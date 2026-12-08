import handmadeGift from '../data/dualcam-gift-story.json';
import firstNameAtHome from '../data/dualcam-dog-name-story.json';
import birthday from '../data/dualcam-birthday-story.json';
import flowers from '../data/dualcam-flowers-story.json';
import concert from '../data/dualcam-concert-story.json';
import skate from '../data/dualcam-skate-story.json';
import selfieWindows from '../data/dualcam-selfie-windows.json';
import riverDad from '../data/dualcam-river-dad-story.json';
import pottery from '../data/dualcam-pottery-story.json';
import market from '../data/dualcam-night-market-story.json';
import summit from '../data/dualcam-summit-story.json';
import marathon from '../data/dualcam-marathon-story.json';
import { catStory, liveStory } from '../data/dualcam-cats-and-live.mjs';
import wedding from '../data/dualcam-wedding-story.json';
import { dualcamBlogPath } from './dualcam-blog.mjs';

export const sceneArticles = [handmadeGift, firstNameAtHome, birthday, concert, flowers, skate, selfieWindows, riverDad, pottery, market, summit, marathon, catStory, liveStory, wedding];
export const scenePath = (locale, slug) => dualcamBlogPath(locale) + slug + '/';
export const sceneLocale = (article, locale) => Object.hasOwn(article.translations, locale) ? locale : (article.localeFallbacks?.[locale] ?? 'en-US');
