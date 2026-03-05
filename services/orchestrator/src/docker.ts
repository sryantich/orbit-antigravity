import Docker from 'dockerode';
import { readFileSync, existsSync } from 'fs';

export function createDockerClient(): Docker {
  const host = process.env.DOCKER_HOST;

  // If using Docker-in-Docker with TLS
  if (host && process.env.DOCKER_TLS_VERIFY === '1') {
    const certPath = process.env.DOCKER_CERT_PATH ?? '/certs/client';

    const ca = existsSync(`${certPath}/ca.pem`) ? readFileSync(`${certPath}/ca.pem`) : undefined;
    const cert = existsSync(`${certPath}/cert.pem`)
      ? readFileSync(`${certPath}/cert.pem`)
      : undefined;
    const key = existsSync(`${certPath}/key.pem`) ? readFileSync(`${certPath}/key.pem`) : undefined;

    const url = new URL(host);

    return new Docker({
      host: url.hostname,
      port: parseInt(url.port) || 2376,
      ca,
      cert,
      key,
    });
  }

  // Default: use local Docker socket
  return new Docker({ socketPath: '/var/run/docker.sock' });
}
