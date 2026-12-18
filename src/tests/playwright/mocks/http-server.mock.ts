import http, { IncomingMessage, Server, ServerResponse } from 'node:http';

export interface MockRouteReply {
  status?: number;
  headers?: Record<string, string>;
  body?: string | Record<string, unknown>;
}

export class LocalHttpMockServer {
  private server: Server | null = null;
  private port = 0;
  private readonly handlers = new Map<string, (req: IncomingMessage) => MockRouteReply>();
  public readonly receivedRequests: Array<{ method: string; url: string }> = [];

  async start(): Promise<string> {
    if (this.server) {
      return this.baseUrl;
    }

    this.server = http.createServer((req: IncomingMessage, res: ServerResponse) => {
      const method = req.method || 'GET';
      const url = req.url || '/';
      this.receivedRequests.push({ method, url });

      const key = `${method} ${url}`;
      const handler = this.handlers.get(key) ?? this.handlers.get(url);

      if (!handler) {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ message: 'Mock route not registered' }));
        return;
      }

      const reply = handler(req);
      const status = reply.status ?? 200;
      const isJson = typeof reply.body === 'object' && reply.body !== null;
      const headers: Record<string, string> = {
        'Content-Type': isJson ? 'application/json' : 'text/plain',
        ...reply.headers,
      };

      res.writeHead(status, headers);
      res.end(isJson ? JSON.stringify(reply.body) : (reply.body ?? ''));
    });

    await new Promise<void>((resolve) => {
      this.server!.listen(0, '127.0.0.1', () => {
        const address = this.server!.address();
        if (address && typeof address !== 'string') {
          this.port = address.port;
        }
        resolve();
      });
    });

    return this.baseUrl;
  }

  get baseUrl(): string {
    if (!this.port) {
      throw new Error('LocalHttpMockServer has not been started yet');
    }
    return `http://127.0.0.1:${this.port}`;
  }

  mockRoute(pathOrMethodAndPath: string, reply: MockRouteReply): void {
    this.handlers.set(pathOrMethodAndPath, () => reply);
  }

  async stop(): Promise<void> {
    if (!this.server) return;
    await new Promise<void>((resolve, reject) => {
      this.server!.close((err) => (err ? reject(err) : resolve()));
    });
    this.server = null;
    this.port = 0;
    this.handlers.clear();
    this.receivedRequests.length = 0;
  }
}
