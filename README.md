# Homburg Linux Website
[Public Website](https://homburglinux.com)

[Admin Documentation](https://homburglinux.com/admin.html)

## Publishing an admin guide

Edit `admin.html`. Paste a block like this inside the relevant `<section data-topic="...">` in `#guides`. Replace the example text and use the same unique, lowercase, hyphenated ID in both places. Keep the ID stable after publication so bookmarks still work.

```html
<details id="my-task" name="guide">
  <summary><strong>Describe the task</strong><span>What the reader will accomplish.</span></summary>
  <div class="instructions">
    <ol>
      <li>Identify prerequisites, permissions and the intended device.</li>
      <li>Give the steps in order using the exact interface labels.</li>
    </ol>
    <p class="verify"><strong>Check the result.</strong> Describe success and what to do if it fails.</p>
    <a class="permalink" href="#my-task">Link to this guide</a>
  </div>
</details>
```

Copy a screenshot link from another guide if useful. Use a compressed JPG in `assets/`, describe the screen in its alt text and keep real identities, tokens and private URLs out of public examples.

For a new topic, copy an entire product section inside `#guides`, change its `data-topic` to a unique key, update the heading and icon, and replace its guides. The page builds the filters, counts and search index from the HTML on load. No separate index or build step is needed.

Preview `admin.html#my-task` locally, test a search for a term from the steps and check the procedure on a pilot machine. Publish the changed HTML and any new assets to the Pages source.
