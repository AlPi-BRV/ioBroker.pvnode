'use strict';

const test = require('node:test');
const assert = require('node:assert');
const path = require('node:path');
const fs = require('node:fs');

const LANGS = ['en', 'de', 'ru', 'pt', 'nl', 'fr', 'it', 'es', 'pl', 'uk', 'zh-cn'];
const admin = path.join(__dirname, '..', 'admin');

test('jsonConfig uses i18n files and every text is translated into 11 languages', () => {
    const cfg = JSON.parse(fs.readFileSync(path.join(admin, 'jsonConfig.json'), 'utf8'));
    assert.strictEqual(cfg.i18n, true);
    const texts = [];
    const walk = o => {
        if (Array.isArray(o)) {
            o.forEach(walk);
        } else if (o && typeof o === 'object') {
            for (const [k, v] of Object.entries(o)) {
                if (['label', 'text', 'help', 'tooltip', 'placeholder', 'title'].includes(k)) {
                    assert.strictEqual(typeof v, 'string', `${k} must be a plain key`);
                    texts.push(v);
                } else {
                    walk(v);
                }
            }
        }
    };
    walk(cfg);
    assert.ok(texts.length > 10);
    for (const l of LANGS) {
        const dict = JSON.parse(fs.readFileSync(path.join(admin, 'i18n', `${l}.json`), 'utf8'));
        for (const t of texts) {
            assert.ok(typeof dict[t] === 'string' && dict[t].length > 0, `${l}: missing "${t}"`);
        }
    }
});
