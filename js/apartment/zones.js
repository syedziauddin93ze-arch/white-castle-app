'use strict';
// Apartment floor-plan zones: clickable rooms and their content links.
// rect is [x, y, w, h] in floor-plan pixels (60px = 1 m).
var APT = window.APT = window.APT || {};
APT.zones = [
  { id: 'tv', name: 'TV', rect: [232, 44, 190, 250], color: '#3d6b8a', file: null, filter: null, blurb: 'Live Makkah and Madinah, muted until you unmute.' },
  { id: 'books', name: 'Bookshelf', rect: [428, 44, 88, 110], color: '#8a5a2b', file: null, filter: null, blurb: 'Hadith: Bukhari and Muslim. Coming later.' },
  { id: 'prayer', name: 'Prayer corner', rect: [522, 44, 104, 170], color: '#2f7d5b', file: 'prayer-guide.json', filter: 'Prayer mat', blurb: 'How to pray, prayer times, duas.' },
  { id: 'kitchen', name: 'Kitchen', rect: [34, 104, 196, 188], color: '#b88a2e', file: null, filter: null, blurb: 'Cookbook and recipes.' },
  { id: 'dining', name: 'Dining', rect: [34, 298, 196, 134], color: '#a4532b', file: 'duas.json', filter: 'dining', blurb: 'Duas and manners at the table.' },
  { id: 'door', name: 'Front door', rect: [300, 372, 90, 62], color: '#7a4fa0', file: 'duas.json', filter: 'Front door', blurb: 'Leaving and entering the home.' },
  { id: 'bedroom', name: 'Bedroom', rect: [634, 44, 172, 202], color: '#3d5a96', file: 'duas.json', filter: 'bedroom', blurb: 'Sleep, waking and dressing.' },
  { id: 'washroom', name: 'Washroom', rect: [634, 254, 172, 178], color: '#2a8a96', file: 'duas.json', filter: 'washroom', blurb: 'Wudu and washroom duas.' },
  { id: 'garage', name: 'Garage and car', rect: [34, 440, 262, 166], color: '#c0572b', file: 'duas.json', filter: 'Garage and car', blurb: 'Travel duas.' },
  { id: 'gym', name: 'Gym', rect: [394, 440, 232, 166], color: '#6b6f78', file: 'gym.json', filter: null, blurb: 'Exercise library and workout log.' }
];
APT.PLAN = { x0: 30, y0: 40, w: 780, h: 570, s: 60 };
