import test from 'node:test';
import assert from 'node:assert/strict';
import { PROFILE_DATA } from '../data/profileData';
import {
  filterSkills,
  formatBioText,
  formatBirthdaySubtitle,
  getChannelRatio,
  getDaysUntilBirthday,
  getSkillCounts,
} from './profile';

test('getSkillCounts accurately summarizes all 12 skills across categories', () => {
  const counts = getSkillCounts(PROFILE_DATA.skills);
  assert.equal(counts.all, 12);
  assert.equal(counts.security, 5);
  assert.equal(counts.development, 5);
  assert.equal(counts.creative, 2);
});

test('filterSkills filters by category and search query case-insensitively', () => {
  const securitySkills = filterSkills(PROFILE_DATA.skills, 'security', '');
  assert.equal(securitySkills.length, 5);
  assert.ok(securitySkills.every((skill) => skill.category === 'security'));

  const sqlMatches = filterSkills(PROFILE_DATA.skills, 'all', '  SQL ');
  assert.equal(sqlMatches.length, 1);
  assert.equal(sqlMatches[0].id, 'sql');

  const combined = filterSkills(PROFILE_DATA.skills, 'creative', 'logo');
  assert.equal(combined.length, 1);
  assert.equal(combined[0].name, 'Logo Designer');

  const none = filterSkills(PROFILE_DATA.skills, 'security', 'video');
  assert.equal(none.length, 0);
});

test('getDaysUntilBirthday handles before, on, and after birthday correctly', () => {
  assert.equal(getDaysUntilBirthday(8, 29, new Date(2026, 7, 29)), 0);
  assert.equal(getDaysUntilBirthday(8, 29, new Date(2026, 7, 28)), 1);
  assert.equal(getDaysUntilBirthday(8, 29, new Date(2026, 7, 30)), 364);
  assert.equal(
    formatBirthdaySubtitle(8, 29, new Date(2026, 7, 29)),
    'Birthday is today',
  );
  assert.equal(
    formatBirthdaySubtitle(8, 29, new Date(2026, 7, 28)),
    'In 1 day',
  );
  assert.equal(
    formatBirthdaySubtitle(8, 29, new Date(2026, 7, 19)),
    'In 10 days',
  );
});

test('getChannelRatio calculates percentages cleanly', () => {
  const ratio = getChannelRatio(24, 200);
  assert.equal(ratio.totalRoles, 224);
  assert.equal(ratio.ownedPercent, 11);
  assert.equal(ratio.adminPercent, 89);

  const empty = getChannelRatio(0, 0);
  assert.equal(empty.totalRoles, 0);
  assert.equal(empty.ownedPercent, 0);
  assert.equal(empty.adminPercent, 0);
});

test('PROFILE_DATA and formatBioText use Ravindu, omit About Avoxx and Avoxx2, and contain all 5 social links', () => {
  assert.equal(PROFILE_DATA.appName, 'Ravindu');
  assert.equal(PROFILE_DATA.socialLinks.length, 5);

  const expectedUrls = [
    'https://t.me/avoxx23',
    'https://www.youtube.com/@thathsara23',
    'https://www.tiktok.com/@avoxx4?_r=1&_t=ZS-9CQTgw4jlOG',
    'https://www.facebook.com/share/1JwWBJUXbh/',
    'https://github.com/rthathsara29lk-afk',
  ];
  assert.deepEqual(
    PROFILE_DATA.socialLinks.map((link) => link.url),
    expectedUrls,
  );

  const text = formatBioText(PROFILE_DATA);
  assert.equal(text.includes('About Avoxx'), false);
  assert.equal(text.includes('Avoxx2'), false);
  assert.match(text, /Ravindu/);
  assert.match(text, /August 29/);
  assert.match(text, /200\+ Channels/);
  assert.match(text, /24 Channels/);
  for (const skill of PROFILE_DATA.skills) {
    assert.ok(text.includes(skill.name), `Missing skill: ${skill.name}`);
  }
  for (const url of expectedUrls) {
    assert.ok(text.includes(url), `Missing social URL: ${url}`);
  }
});
