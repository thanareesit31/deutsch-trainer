import assert from 'node:assert/strict';
import {a14Courses} from '../src/data/a14-vocabulary';
import {learnReleaseVocabulary,releaseVocabularyItems} from '../src/lib/release-vocabulary-learning';
import {lessonVocabularyImageGroups,vocabularyImagePages} from '../src/lib/vocabulary-image-content';
import {selectReleaseTask} from '../src/lib/a13-practice-selection';
import {gradeReleaseTask} from '../src/lib/a13-release';

assert.equal(a14Courses.length,6);
for(const course of a14Courses){
  const items=releaseVocabularyItems(course);
  const groups=lessonVocabularyImageGroups(items,course.lessonId);
  const pages=groups.flatMap(g=>vocabularyImagePages(g.wordOrder));
  assert.equal(new Set(pages.flat()).size,24);
  assert.ok(pages.every(p=>p.length>0 && p.length<=6));
  assert.ok(!selectReleaseTask(course,learnReleaseVocabulary(null,course,[])));
  for(const item of items){
    assert.ok(item.audio && item.image);
    const state=learnReleaseVocabulary(null,course,[item.id]);
    assert.equal(selectReleaseTask(course,state)?.task.targetId,item.id);
  }
  for(const task of course.tasks){
    assert.equal(new Set(task.options).size,task.options.length);
    assert.ok(gradeReleaseTask(task,task.acceptedAnswers[0]));
  }
  console.log(course.lessonId,groups.length,pages.length,course.tasks.length);
}
