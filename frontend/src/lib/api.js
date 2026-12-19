const BASE = import.meta.env.VITE_API_BASE || '';

export class ApiError extends Error {
  constructor(errors, status) {
    super(errors && errors[0] ? errors[0].message : 'Request failed');
    this.errors = errors || [];
    this.status = status;
  }
  forField(field) {
    const hit = this.errors.find((e) => e.field === field);
    return hit ? hit.message : '';
  }
}

export async function api(path, { method = 'GET', body } = {}) {
  let res;
  try {
    res = await fetch(BASE + path, {
      method,
      headers: body ? { 'content-type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError([{ field: 'network', message: 'Cannot reach the server. Check your connection and try again.' }], 0);
  }
  let data = null;
  try {
    data = await res.json();
  } catch {
    /* non JSON response */
  }
  if (!res.ok || (data && data.ok === false)) {
    throw new ApiError((data && data.errors) || [{ field: 'server', message: 'The server sent an unexpected response.' }], res.status);
  }
  return data;
}
