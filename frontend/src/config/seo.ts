import seoConfig from '../../seo.config.json';

export default seoConfig;

export const absoluteUrl = (path: string) => {
  const base = seoConfig.siteUrl.replace(/\/$/, '');
  if (!path || path === '/') return `${base}/`;
  return `${base}${path.startsWith('/') ? path : `/${path}`}`;
};
