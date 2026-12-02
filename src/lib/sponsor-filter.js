// Which affiliate offers are worth showing (audit home-9). A card that cannot earn is only clutter between
// the visitor and the result: a plain link to a marketplace home or search page carries no tracking, so the
// site gets nothing for it. Pure functions; the config is passed in (src/config/monetization.json).
import { pickPrefix } from './affiliate-link.js';

// Marketplaces that only pay through a tracked link.
const MARKETPLACES = ['shopee.vn', 'lazada.vn', 'tiki.vn', 'tiktok.com', 'amazon.com', 'amazon.co.uk', 'amazon.sg'];
// Query parameters that carry an affiliate id on those sites (Amazon Associates `tag`, Shopee/Lazada affiliate ids…).
const TRACKING_PARAM = /[?&](tag|aff_id|affiliate_id|af_siteid|aff_sub\d*|sub_id\d*|utm_source|laz_trackid|mmp_pid)=[^&]+/i;

const hostOf = (url) => { try { return new URL(url).hostname.toLowerCase(); } catch { return ''; } };
const isMarketplace = (host) => MARKETPLACES.some((m) => host === m || host.endsWith('.' + m));

/**
 * True when a click on the offer can be credited to the site:
 * - wrapped offers (wrapWithAccesstrade, the default): a deep-link prefix exists for the merchant;
 * - unwrapped offers: the URL is the owner's own tracked link (for example go.isclix.com/deep_link/…),
 *   i.e. anything except a bare marketplace URL without an affiliate parameter.
 */
export function canEarn(offer, config = {}) {
  const url = String(offer?.url || '').trim();
  const host = hostOf(url);
  if (!host) return false;
  if (offer.wrapWithAccesstrade !== false) {
    return Boolean(pickPrefix(url, config.accesstradeDeepLinkPrefixes, config.accesstradeDeepLinkPrefix));
  }
  return !isMarketplace(host) || TRACKING_PARAM.test(url);
}

/** Offers that can earn, in their original order. */
export const earningOffers = (offers, config = {}) => (offers || []).filter((o) => canEarn(o, config));
