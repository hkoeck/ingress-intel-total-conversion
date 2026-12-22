import { describe, it, before, beforeEach } from 'mocha';
import { expect } from 'chai';
import * as sinon from 'sinon';

/* global IITC */

describe('IITC.search.QueryResultsView', () => {
  let View;
  let view;
  const titles = () => [...view.list.children].map((item) => item.querySelector('a')?.textContent ?? item.textContent);
  const result = (title) => ({ title });

  before(async () => {
    // the other specs keep the stub of _mocks.js
    const stub = IITC.search.QueryResultsView;
    await import('../core/code/search_query_results_view.js');
    View = IITC.search.QueryResultsView;
    IITC.search.QueryResultsView = stub;
  });

  beforeEach(() => {
    view = new View('test', false);
  });

  it('replaces the initial text with the first result', () => {
    expect(titles()).to.deep.equal(['No local results.']);
    view.renderResults([result('A')], () => {});
    expect(titles()).to.deep.equal(['A']);
  });

  it('appends results added to the end and keeps the items shown', () => {
    const results = [result('A')];
    view.renderResults(results, () => {});
    const first = view.list.firstElementChild;
    const create = sinon.spy(view, 'createListItem');

    results.push(result('B'), result('C'));
    view.renderResults(results, () => {});

    expect(titles()).to.deep.equal(['A', 'B', 'C']);
    expect(view.list.firstElementChild).to.equal(first);
    expect(create.callCount).to.equal(2);
  });

  it('draws the whole list again when results are put in front, removed or unchanged in number', () => {
    const results = [result('B'), result('C')];
    view.renderResults(results, () => {});
    results.unshift(result('A'));
    view.renderResults(results, () => {});
    expect(titles()).to.deep.equal(['A', 'B', 'C']);

    results.pop();
    view.renderResults(results, () => {});
    expect(titles()).to.deep.equal(['A', 'B']);

    results[0].title = 'Z';
    view.renderResults(results, () => {});
    expect(titles()).to.deep.equal(['Z', 'B']);
  });

  it('says so when there are no results, and drops that text for the next one', () => {
    view.renderResults([], () => {});
    expect(titles()).to.deep.equal(['No results found.']);
    view.renderResults([result('A')], () => {});
    expect(titles()).to.deep.equal(['A']);
  });

  it('passes the result of an appended item to the handler', () => {
    const results = [result('A')];
    const handler = sinon.spy();
    view.renderResults(results, handler);
    results.push(result('B'));
    view.renderResults(results, handler);
    view.list.lastElementChild.click();
    expect(handler.calledOnce).to.equal(true);
    expect(handler.firstCall.args[0]).to.equal(results[1]);
  });
});
