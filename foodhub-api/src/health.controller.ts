import { Controller, Get } from '@nestjs/common';
import { hostname } from 'node:os';

/** Exposes instance identity for load-balanced deployments. */
@Controller()
export class HealthController {
  /** Returns the running container or host name. */
  @Get('whoami')
  whoami() {
    return { instance: hostname() };
  }
}
