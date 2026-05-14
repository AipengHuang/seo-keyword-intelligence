export class DataForSEOClient {
  private authHeader: string;
  private baseUrl = 'https://api.dataforseo.com/v3';

  constructor(login?: string, password?: string) {
    const l = login || process.env.DATAFORSEO_LOGIN;
    const p = password || process.env.DATAFORSEO_PASSWORD;
    if (!l || !p) throw new Error('DATAFORSEO_LOGIN and DATAFORSEO_PASSWORD required');
    this.authHeader = 'Basic ' + Buffer.from(`${l}:${p}`).toString('base64');
  }

  async post<T = unknown>(endpoint: string, body: unknown[]): Promise<T[]> {
    const url = `${this.baseUrl}${endpoint}`;
    let lastError: Error | null = null;

    for (let attempt = 0; attempt < 3; attempt++) {
      if (attempt > 0) {
        await new Promise(r => setTimeout(r, 1000 * Math.pow(2, attempt)));
      }
      try {
        const res = await fetch(url, {
          method: 'POST',
          headers: {
            'Authorization': this.authHeader,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(body),
        });

        // Always try to parse JSON first — DataForSEO returns structured errors even on 4xx
        let json: any;
        try {
          json = await res.json();
        } catch {
          throw new Error(`HTTP ${res.status}: non-JSON response from ${endpoint}`);
        }

        if (json.status_code !== 20000) {
          throw new Error(`API error ${json.status_code}: ${json.status_message}`);
        }

        const results: T[] = [];
        for (const task of json.tasks || []) {
          if (task.status_code !== 20000) {
            const err = new Error(`Task error ${task.status_code}: ${task.status_message}`);
            (err as any).statusCode = task.status_code;
            throw err;
          }
          if (task.result) {
            results.push(...task.result);
          }
        }
        return results;
      } catch (err) {
        lastError = err instanceof Error ? err : new Error(String(err));
        // Don't retry on 4xx client errors (payment required, access denied, invalid params)
        const code = (lastError as any).statusCode as number | undefined;
        if (code && code >= 40000 && code < 50000) break;
        if (attempt === 2) break;
      }
    }
    throw lastError || new Error('Request failed');
  }
}
