   // scripts/consumer.ts
    // Run one consumer: npx tsx scripts/consumer.ts kitchen   (or: notification)
    import amqp from 'amqplib';

    const queue = process.argv[2] ?? 'kitchen';
    const conn = await amqp.connect(process.env.RABBIT_URL ?? 'amqp://localhost');
    const ch = await conn.createChannel();

    // Setup exchanges
    await ch.assertExchange('orders', 'fanout', { durable: true });
    await ch.assertExchange('orders.dlx', 'fanout', { durable: true });

    // Setup Dead Letter Queue (DLQ)
    await ch.assertQueue(`${queue}.dlq`, { durable: true });
    await ch.bindQueue(`${queue}.dlq`, 'orders.dlx', '');

    // Setup main queue with DLX forwarding
    await ch.assertQueue(queue, { durable: true, deadLetterExchange: 'orders.dlx' });
    await ch.bindQueue(queue, 'orders', '');
    await ch.prefetch(1);

    // Part C: Track processed event IDs in memory
    const processed = new Set<string>();

    await ch.consume(queue, (msg) => {
      if (!msg) return;

      const event = JSON.parse(msg.content.toString());

      // Part C: Idempotency check
      if (processed.has(event.eventId)) {
        console.log(`[${queue}] skip duplicate ${event.eventId}`);
        ch.ack(msg); // Acknowledge so RabbitMQ removes the duplicate from the queue
        return;
      }

      // Part D: Poison message handling (Empty items)
      if (!event.items || event.items.length === 0) {
        console.log(`[${queue}] poison message detected (no items), rejecting: ${event.eventId}`);
        // reject and DO NOT requeue -> RabbitMQ routes it to DLX (orders.dlx) -> kitchen.dlq
        ch.nack(msg, false, false);
        return;
      }

      // Normal processing
      console.log(`[${queue}] got ${event.type} ${event.eventId}`);
      processed.add(event.eventId); // Mark as processed
      ch.ack(msg);
    });

    console.log(`[${queue}] waiting for events...`);