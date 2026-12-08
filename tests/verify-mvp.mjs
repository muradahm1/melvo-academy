import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const rootDir = process.cwd();

async function runTests() {
  console.log('Running Melvo Academy MVP verification suite...\n');

  // 1. Verify HTML files and local asset/script references
  const htmlFiles = ['index.html', 'login.html', 'register.html', 'dashboard.html', 'courses.html', 'lesson.html', 'tutor.html'];
  for (const file of htmlFiles) {
    const fullPath = path.join(rootDir, file);
    assert.ok(fs.existsSync(fullPath), `Missing HTML file: ${file}`);
    const html = fs.readFileSync(fullPath, 'utf8');

    const localRefs = [...html.matchAll(/(?:href|src)="(?!https?:\/\/|#)([^"?#]+)(?:\?[^"]*)?"/g)].map((m) => m[1]);
    for (const ref of localRefs) {
      assert.ok(fs.existsSync(path.join(rootDir, ref)), `Broken reference "${ref}" in ${file}`);
    }
  }
  console.log('✓ All 7 HTML pages and local CSS/JS references resolve cleanly.');

  // 2. Verify i18n key parity (om & en)
  const { UI_TRANSLATIONS } = await import('../js/data/i18n-data.js');
  const omKeys = Object.keys(UI_TRANSLATIONS.om);
  const enKeys = Object.keys(UI_TRANSLATIONS.en);
  assert.deepEqual(omKeys.sort(), enKeys.sort(), 'Mismatch between om and en translation keys');
  for (const k of omKeys) {
    assert.ok(UI_TRANSLATIONS.om[k].trim().length > 0, `Empty om translation for ${k}`);
    assert.ok(UI_TRANSLATIONS.en[k].trim().length > 0, `Empty en translation for ${k}`);
  }
  console.log(`✓ i18n dictionary verified (${omKeys.length} keys in both Afaan Oromo and English).`);

  // 3. Verify course structure & lessons 1-3 completeness
  const { BEGINNER_COURSE } = await import('../js/data/course-data.js');
  assert.equal(BEGINNER_COURSE.modules.length, 4, 'Course must have 4 modules');
  assert.equal(BEGINNER_COURSE.translationStatus, 'sample-review-needed');

  const allLessons = BEGINNER_COURSE.modules.flatMap((m) => m.lessons);
  assert.equal(allLessons.length, 20, 'Course must have 20 outlined lessons');

  const available = allLessons.filter((l) => l.status === 'available');
  assert.equal(available.length, 3, 'First 3 lessons must be fully available');
  for (const lesson of available) {
    assert.ok(lesson.video && lesson.video.transcript, `Missing video data in ${lesson.id}`);
    assert.ok(lesson.explanationOm.length >= 3, `Missing Oromo explanation in ${lesson.id}`);
    assert.ok(lesson.examples.length >= 3, `Missing examples in ${lesson.id}`);
    assert.ok(lesson.vocabulary.length >= 5, `Missing vocabulary in ${lesson.id}`);
    const types = new Set(lesson.quiz.map((q) => q.type));
    assert.ok(types.has('multiple_choice') && types.has('fill_blank') && types.has('translate') && types.has('match'),
      `Lesson ${lesson.id} must cover all 4 quiz question types`);
  }
  console.log('✓ Beginner A1 course structure & Lessons 1–3 verified.');

  // 4. Verify quiz evaluation engine
  const { evaluateQuizQuestion } = await import('../js/components/quiz-engine.js');
  const lesson3 = available[2];
  const mc = lesson3.quiz.find((q) => q.type === 'multiple_choice');
  assert.equal(evaluateQuizQuestion(mc, 1).isCorrect, true);
  assert.equal(evaluateQuizQuestion(mc, 0).isCorrect, false);

  const fb = lesson3.quiz.find((q) => q.type === 'fill_blank');
  assert.equal(evaluateQuizQuestion(fb, ' Name ').isCorrect, true);
  assert.equal(evaluateQuizQuestion(fb, 'wrong').isCorrect, false);

  const tr = lesson3.quiz.find((q) => q.type === 'translate');
  assert.equal(evaluateQuizQuestion(tr, 'I am from Ethiopia.').isCorrect, true);
  assert.equal(evaluateQuizQuestion(tr, 'I from Ethiopia').isCorrect, false);

  const mt = lesson3.quiz.find((q) => q.type === 'match');
  assert.equal(
    evaluateQuizQuestion(mt, {
      Student: 'Barataa / Barattuu',
      Teacher: 'Barsiisaa / Barsiistuu',
      'Nice to meet you': 'Wal baruun keenya natti tole'
    }).isCorrect,
    true
  );
  assert.equal(evaluateQuizQuestion(mt, { Student: 'Barataa / Barattuu' }).isCorrect, false);
  console.log('✓ Quiz evaluation engine verified across all 4 question types.');

  // 5. Verify progress tracking (no fake stats, real updates)
  const { enterDemoMode } = await import('../js/services/auth.service.js');
  const { getStudentProgress, markLessonComplete, recordQuizAttempt } = await import('../js/services/progress.service.js');
  const demoUser = enterDemoMode('Chaltu');
  const initial = await getStudentProgress(demoUser);
  assert.equal(initial.completedCount, 0);
  assert.equal(initial.coursePercent, 0);
  assert.equal(initial.accuracyPercent, null);

  await recordQuizAttempt(demoUser, lesson3, { totalQuestions: 4, correctCount: 3 });
  const afterLesson = await markLessonComplete(demoUser, lesson3);
  assert.equal(afterLesson.completedCount, 1);
  assert.equal(afterLesson.quizAttemptsCount, 1);
  assert.equal(afterLesson.accuracyPercent, 75);
  assert.equal(afterLesson.coursePercent, 5); // 1 of 20 = 5%
  console.log('✓ Real progress tracking verified (starts at 0, updates strictly from student activity).');

  // 6. Verify AI Guided Demo fallback
  const { generateGuidedDemoReply } = await import('../js/services/ai.service.js');
  const correctionReply = generateGuidedDemoReply('I from Ethiopia.');
  assert.ok(correctionReply.includes('I am from Ethiopia.'), 'Should correct "I from Ethiopia."');
  const oromoSupportReply = generateGuidedDemoReply('Afaan Oromoon naaf ibsi');
  assert.ok(oromoSupportReply.includes('Itoophiyaa'), 'Should provide Afaan Oromo support');
  console.log('✓ AI Guided Demo fallback verified.');

  // 7. Verify 3D adaptive capability gating & motion module safety
  const { shouldEnableWebGL3D } = await import('../js/components/hero-3d.js');
  assert.equal(shouldEnableWebGL3D({ reducedMotion: true, width: 1280, coarsePointer: false, cores: 8, webglSupported: true }), false);
  assert.equal(shouldEnableWebGL3D({ reducedMotion: false, width: 390, coarsePointer: true, cores: 8, webglSupported: true }), false);
  assert.equal(shouldEnableWebGL3D({ reducedMotion: false, width: 1280, coarsePointer: false, cores: 2, webglSupported: true }), false);
  assert.equal(shouldEnableWebGL3D({ reducedMotion: false, width: 1280, coarsePointer: false, cores: 8, webglSupported: true }), true);
  await import('../js/utils/motion.js');
  console.log('✓ Adaptive 3D capability gating & motion engine verified.');

  // 8. Verify /api/tutor serverless handler & no secrets in frontend JS
  const tutorHandler = require('../api/tutor.js');
  const mockRes = () => {
    const out = { statusCode: 200, headers: {}, body: null };
    return {
      setHeader: (k, v) => { out.headers[k] = v; },
      status: (code) => {
        out.statusCode = code;
        return { json: (data) => { out.body = data; return out; } };
      },
      out
    };
  };

  const getRes = mockRes();
  await tutorHandler({ method: 'GET', headers: {} }, getRes);
  assert.equal(getRes.out.statusCode, 405);

  delete process.env.GEMINI_API_KEY;
  const unconfiguredRes = mockRes();
  await tutorHandler({ method: 'POST', headers: {}, body: { message: 'Hello' } }, unconfiguredRes);
  assert.equal(unconfiguredRes.out.statusCode, 200);
  assert.equal(unconfiguredRes.out.body.configured, false);

  // Ensure no hardcoded AI keys exist in js/
  const jsFiles = walkFiles(path.join(rootDir, 'js'));
  for (const jsFile of jsFiles) {
    const content = fs.readFileSync(jsFile, 'utf8');
    assert.ok(!content.includes('AIzaSy'), `Potential hardcoded Google API key in ${jsFile}`);
  }
  // 8. Live HTTP smoke test using dev-server.mjs on an ephemeral port
  const { createAppServer } = await import('../dev-server.mjs');
  const server = createAppServer();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  try {
    const port = server.address().port;
    const base = `http://127.0.0.1:${port}`;
    for (const page of htmlFiles) {
      const res = await fetch(`${base}/${page}`);
      assert.equal(res.status, 200, `Expected 200 for ${page}`);
      assert.ok((res.headers.get('content-type') || '').includes('text/html'));
    }
    const cssRes = await fetch(`${base}/css/global.css`);
    assert.equal(cssRes.status, 200);
    assert.ok((cssRes.headers.get('content-type') || '').includes('text/css'));

    const jsRes = await fetch(`${base}/js/pages/landing.page.js`);
    assert.equal(jsRes.status, 200);
    assert.ok((jsRes.headers.get('content-type') || '').includes('javascript'));

    const apiRes = await fetch(`${base}/api/tutor`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: 'I from Ethiopia.' })
    });
    assert.equal(apiRes.status, 200);
    const apiJson = await apiRes.json();
    assert.equal(apiJson.configured, false);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
  console.log('✓ Live HTTP server & /api/tutor integration smoke test passed.');
  console.log('\nAll verification checks passed!');
}

function walkFiles(dir) {
  let results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) results = results.concat(walkFiles(full));
    else if (entry.name.endsWith('.js')) results.push(full);
  }
  return results;
}

runTests().catch((err) => {
  console.error(err);
  process.exit(1);
});
