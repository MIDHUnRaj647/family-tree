import { state } from './state.js';
import { t } from './i18n.js';

export function getPlanCatalog() {
  const freeTrees = state.limits.trees || 1;
  const freeMembers = state.limits.members || 50;
  const freePhotos = state.limits.photos || 10;
  const packTrees = state.limits.packTrees || 5;
  const packMembers = state.limits.packMembers || 100;
  const packPhotos = state.limits.packPhotos || 50;
  const packMemories = state.limits.packMemories || 50;
  return {
    free: {
      id: 'free',
      title: t('freeTitle'),
      price: '₹0',
      period: 'forever',
      summary: '1 tree · 50 members · 10 profile photos (ad-supported)',
      features: [
        freeTrees + (freeTrees === 1 ? ' family tree' : ' family trees') + ' · up to ' + freeMembers + ' members',
        'Profile photos for ' + freePhotos + ' members / tree',
        'Descendant Tree & Pedigree views',
        'Set-as-Me perspective & Cultural profiles',
        'Remembrance Tributes & Smart Suggestions',
        'Printable JPEG Tree Poster (with diagonal watermark)',
        'Ad-supported free tier (sign in free to sync & export)'
      ]
    },
    pack: {
      id: 'pack',
      title: 'Heritage Pack',
      price: '₹99',
      period: '₹99 once (lifetime)',
      summary: '5 trees · 100 members/tree · 50 album photos/tree · no watermark',
      features: [
        'Up to ' + packTrees + ' family trees · ' + packMembers + ' members / tree',
        packPhotos + ' profile photos + ' + packMemories + ' memory album photos / tree',
        'Fan Chart & Family Map views',
        'Relationship Finder',
        'Invite-to-update profile links for relatives',
        'Export PNG/JPEG Tree Poster (styles & up to 4800px, no watermark)',
        '100% Ad-free experience'
      ]
    },
    premium: {
      id: 'premium',
      title: t('premiumTitle'),
      price: '₹99',
      period: '₹99/month or ₹499/year',
      summary: 'Unlimited + Elder Voice + Merging + WhatsApp cards + ad-free + no watermark',
      features: [
        'Unlimited trees, members, profile photos & memory albums',
        'Co-Editor & Viewer collaboration invites',
        'Elder Voice Stories (60s audio recordings)',
        'Tree Merging / Branch Linking',
        'Milestones feed & WhatsApp Milestone Cards',
        'Read-only Share Links (with expiry & revoke)',
        'Watermark-free PNG & JPEG Posters (all styles & resolutions)',
        '100% Ad-free experience'
      ]
    }
  };
}
