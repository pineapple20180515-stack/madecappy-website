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
let posts=0, indexes=0, demos=0, cues=0, lessons=0;
const editorial = new Map(), linkedLessons = new Set();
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
      assert.equal(all(html,n=>attr(n,'class')==='guide-check').length,1,'Missing playback or framing check');
      for(const path of links.filter(href=>href.endsWith('#how-to'))) {
        linkedLessons.add(file+'#'+path);
        assert(existsSync(join(root, path.split('#')[0], 'index.html')), 'Missing example '+path);
      }
      if(snapshot) assert.equal(text(tags(html,'article')[0]),text(tags(doc,'article')[0]));
      continue;
    }
    posts++;
    const slug = file.split('/').at(-2);
    const sourceFile = 'src/data/dualcam-'+slug+'.json';
    const entry = existsSync(sourceFile) ? JSON.parse(readFileSync(sourceFile,'utf8')) : null;
    const copy = entry?.translations[locale];
    if(copy?.question || copy?.directAnswer || copy?.guideExample) {
      lessons++;
      const path = '/dualcam/'+file.slice(0,-'index.html'.length);
      const canonical = 'https://www.madecappy.com'+path;
      const lesson = path+'#how-to';
      const field = name=>{
        const matches=all(html,n=>attr(n,'class')===name);
        assert.equal(matches.length,1,'Expected exactly one .'+name);
        return matches[0];
      };
      assert(copy.question?.trim() && copy.directAnswer?.trim() && copy.guideExample?.trim(),'Incomplete question and answer');
      assert.equal(tags(html,'h1').length,1);
      assert.equal(text(tags(html,'h1')[0]),copy.question.normalize());
      assert.equal(text(field('direct-answer')),copy.directAnswer.normalize());
      assert.equal(text(field('story-title')),copy.title.normalize());
      assert.equal(tags(html,'p').filter(p=>text(p)===copy.directAnswer.normalize()).length,1);
      assert.equal(attr(tags(html,'link').find(n=>attr(n,'rel')==='canonical'),'href'),canonical);
      const downloads = tags(html,'a').filter(n=>attr(n,'data-store-link')!=null);
      assert.deepEqual(downloads.map(n=>attr(n,'data-placement')),['story-player','story-steps']);
      for(const a of downloads) {
        assert.equal(attr(a,'data-store-campaign'),entry.downloadCampaigns[locale]);
        assert.equal(attr(a,'href').split('?')[0],'https://apps.apple.com/app/id6774681432');
      }
      const schema = JSON.parse(words(tags(html,'script').find(n=>attr(n,'type')==='application/ld+json')));
      assert.equal(schema.headline,copy.question);
      assert.equal(schema.abstract,copy.directAnswer);
      assert.equal(schema.url,canonical);
      if(entry.preferHosted) {
        const video = tags(html,'video')[0];
        assert.equal(attr(video,'src'),entry.mp4[locale]);
        assert.equal(schema.video.contentUrl,new URL(attr(video,'src'),canonical).href);
        assert.equal(schema.video.thumbnailUrl,new URL(attr(video,'poster'),canonical).href);
        assert.equal(schema.video.inLanguage,locale);
        assert.equal(schema.video.duration,'PT'+copy.durationSeconds+'S');
        assert(copy.durationSeconds>0);
        for(const key of ['src','poster']) assert(existsSync(join(root,attr(video,key))));
        for(const n of tags(html,'a').filter(a=>attr(a,'data-shot-seek')!=null))
          assert(Number(attr(n,'data-shot-seek'))<copy.durationSeconds,'Chapter outside video');
      }
      const indexPath = path.slice(0,-slug.length-1);
      const index = parse(readFileSync(join(snapshot||root,indexPath,'index.html'),'utf8'));
      assert(tags(index,'a').some(a=>attr(a,'href')===lesson&&text(a).includes(copy.guideExample.normalize())),'Missing blog index lesson');
      const next = tags(field('shot-links'),'a').map(a=>attr(a,'href'));
      assert(next.some(href=>href.startsWith(indexPath)&&href!==path),'Missing same-language related story');
      for(const href of next) assert(existsSync(join(root,href.split('#')[0],'index.html')),'Broken related link '+href);
      for(const href of next.filter(path=>path.includes('/guides/'))) {
        const key=href.slice('/dualcam/'.length)+'index.html';
        if(!editorial.has(key)) editorial.set(key,[]);
        editorial.get(key).push({lesson,date:entry.date});
      }
    }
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
for(const [file,examples] of editorial) {
  for(const {lesson} of examples.sort((a,b)=>b.date.localeCompare(a.date)).slice(0,2))
    assert(linkedLessons.has(file+'#'+lesson),file+' is missing '+lesson);
}
console.log({posts,indexes,demos,cues,lessons,publicSnapshot:Boolean(snapshot),passed:!process.exitCode});
