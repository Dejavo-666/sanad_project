export async function readJsonSafe<T>(response: Response): Promise<T | null> {
  try {
    return (await response.json()) as T;
  } catch (error) {
    console.error('community.response_json_read_failed', error);
    return null;
  }
}
