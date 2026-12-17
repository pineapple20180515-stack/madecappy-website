// Run after astro build. Accepts a second static tree of public HTML for release verification.
// node scripts/dualcam/check-blog-howto.mjs [dist] [public-snapshot]
import assert from 'node:assert/strict';
import {readFileSync, readdirSync, existsSync} from 'node:fs';
import {join} from 'node:path';
import {parse} from 'parse5';

const [root = 'dist', snapshot] = process.argv.slice(2);
const data = lang => JSON.parse(readFileSync('src/data/dualcam-howto/'+lang+'.json','utf8'));
const other = data('other');
const main = Object.fromEntries(['zh-Hans','en-US','th'].map(lang=>[lang,data(lang)]));
const attr = (node,key) => node.attrs?.find(a=>a.name===key)?.value;
const all = (node,test) => [
  ...(test(node) ? [node] : []), ...(node.childNodes ?? []).flatMap(child=>all(child,test))
];
const tags = (node,tag) => all(node, el=>el.tagName===tag);
const words = node => (node.value ?? node.childNodes.map(words).join('')).replace(/\s+/g,' ').trim();
const text = node => words(node).normalize();
const byId = (node,id) => all(node,el=>attr(el,'id')===id);
const files = readdirSync(join(root,'dualcam'),{recursive:true})
  .filter(f=>/(^|\/)blog\/(?:[^/]+\/)?index\.html$|\/guides\/[^/]+\/index\.html$/.test(f));
assert(files.length,'No DualCam HTML found. Run the site build first.');
const seen = new Set(), questions = new Set();
let posts=0, indexes=0, demos=0, cues=0;
for (const file of files) {
  try {
    const get = dir=>parse(readFileSync(join(dir,'dualcam',file),'utf8'));
    const doc = get(root);
    const html = snapshot ? get(snapshot) : doc;
    const locale = attr(tags(html,'html')[0],'lang');
    const links = tags(html,'a').map(a=>attr(a,'href')).filter(Boolean);
    if(file.endsWith('blog/index.html')) {
      indexes++;
      const entries = tags(html,'article');
      assert(entries.length>0,'No articles');
      for(const card of entries) {
        const story = attr(tags(card,'a')[0],'href');
        assert(links.includes(story+'#how-to'),'Missing tutorial link for '+story);
      }
      continue;
    }
    if (file.includes('/guides/')) {
      demos++;
      assert.equal(all(html,n=>attr(n,'data-choice')!=null).length,3);
      assert.equal(tags(tags(html,'main')[0],'li').filter(n=>tags(n,'h2').length).length,5);
      if(snapshot) assert.equal(text(tags(html,'article')[0]),text(tags(doc,'article')[0]));
      continue;
    }
    posts++;
    const slug = file.split('/').at(-2);
    const guide = main[locale]?.[slug] ?? (slug==='christmas-photo-card' ? other[locale] : null);
    assert(guide,'No authored guide for '+locale+' '+slug);
    seen.add(locale+'/'+slug);
    assert(!questions.has(guide.title),'Repeated shooting question');
    questions.add(guide.title);
    assert(links.includes('#how-to'),'Missing in-article shortcut');
    const sections = byId(html,'how-to');
    assert.equal(sections.length,1);
    const s = sections[0];
    assert.equal(text(tags(s,'h2')[0]),guide.title.normalize());
    assert.equal(tags(s,'li').length,3);
    assert.equal(guide.steps.length,3);
    assert.equal(guide.faq.length,2);
    for (const [i,pair] of [...guide.steps,guide.faq].entries()) {
      assert.equal(pair.length,2);
      const block = i===3 ? all(s,n=>attr(n,'class')==='answer')[0] : tags(s,'li')[i];
      for(const [j,tag] of ['h3','p'].entries()) {
        assert(pair[j].trim(),'Empty step/answer');
        assert.equal(text(tags(block,tag)[0]),pair[j].normalize());
      }
    }
    const jumps = tags(s,'a').filter(a=>attr(a,'data-shot-seek')!=null);
    if(jumps.length) {
      assert.equal(jumps.length,3);
      const source = attr(tags(html,'video')[0],'src');
      let prior=-1;
      for (const jump of jumps) {
        const start = Number(attr(jump,'data-shot-seek'));
        assert(start>prior && attr(jump,'href')===source+'#t='+start);
        assert(existsSync(join(root,attr(tags(jump,'img')[0],'src'))));
        prior=start;
        cues++;
      }
    }
    if(snapshot) assert.equal(text(s),text(byId(doc,'how-to')[0]));
  } catch(error) {
    console.error('FAIL',file,error.message);
    process.exitCode=1;
  }
}
for (const [lang,set] of Object.entries(main)) for (const slug of Object.keys(set))
  assert(seen.has(lang+'/'+slug),'Missing built story '+lang+'/'+slug);
for (const lang of Object.keys(other)) assert(seen.has(lang+'/christmas-photo-card'));
console.log({posts,indexes,demos,cues,publicSnapshot:Boolean(snapshot),passed:!process.exitCode});
