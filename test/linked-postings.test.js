const assert = require("node:assert/strict");
const {afterEach, test} = require("node:test");

const {Caller} = require("../lib/node/caller.js");
const {NODE_API_VALIDATORS} = require("../lib/node/validators.js");

const originalFetch = global.fetch;
afterEach(() => {
    global.fetch = originalFetch;
});

function posting(id) {
    return {
        id, revisionId: "revision", totalRevisions: 1, ownerName: "alice", bodySrcHash: "",
        body: JSON.stringify({text: id}), heading: id, createdAt: 0, revisionCreatedAt: 0
    };
}

test("caller validates and decodes linked postings inside feed stories", async () => {
    const child = {...posting("child"), linkedPostings: [posting("grandchild")]};
    const parent = {...posting("parent"), linkedPostings: [child]};
    const feed = {
        before: 0, after: 0, totalInPast: 0, totalInFuture: 0,
        stories: [{
            id: "story", feedName: "timeline", storyType: "posting-added", createdAt: 0,
            publishedAt: 0, moment: 0, posting: parent
        }]
    };
    global.fetch = async () => ({ok: true, json: async () => feed});
    const caller = new Caller();
    caller.nodeUrl("https://example.com");

    const result = await caller.call("getFeedSlice", "/feeds/timeline", {schema: "FeedSliceInfo", bodies: true});

    assert.deepEqual(result.stories[0].posting.linkedPostings[0].body, {text: "child"});
    assert.deepEqual(result.stories[0].posting.linkedPostings[0].linkedPostings[0].body, {text: "grandchild"});
    assert.equal(typeof child.body, "string");
});

test("posting schema rejects invalid linked postings", () => {
    const child = posting("child");
    delete child.id;
    const parent = {...posting("parent"), linkedPostings: [child]};

    assert.equal(NODE_API_VALIDATORS.PostingInfo(parent), false);
});

test("posting schema accepts missing, null and empty linked postings", () => {
    assert.equal(NODE_API_VALIDATORS.PostingInfo(posting("parent")), true);
    for (const linkedPostings of [null, []]) {
        const parent = {...posting("parent"), linkedPostings};
        assert.equal(NODE_API_VALIDATORS.PostingInfo(parent), true);
        assert.deepEqual(parent.linkedPostings, linkedPostings);
    }
});
