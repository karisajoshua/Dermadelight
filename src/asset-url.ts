export const ASSET_BUCKET = 'dermadelight-assets';

export function assetUrl(path: string, projectUrl = ''): string {
  const key = path.replace(/^\/images\//, '').replace(/^\/+/, '');
  if (!key || key.split('/').some(segment => segment === '..' || segment === '.')) {
    throw new Error('Invalid asset path');
  }
  if (!projectUrl) return `/images/${key}`;
  const base = new URL(projectUrl);
  if (base.protocol !== 'https:' && base.hostname !== 'localhost' && base.hostname !== '127.0.0.1') {
    throw new Error('Supabase URL must use HTTPS');
  }
  return `${base.origin}/storage/v1/object/public/${ASSET_BUCKET}/${key.split('/').map(encodeURIComponent).join('/')}`;
}

export function imageCandidates(path: string, projectUrl = ''): string[] {
  return [path, ...['png', 'jpg', 'jpeg'].map(extension => path.replace(/\.webp$/, `.${extension}`))]
    .filter((value, index, all) => all.indexOf(value) === index)
    .map(value => assetUrl(value, projectUrl));
}
