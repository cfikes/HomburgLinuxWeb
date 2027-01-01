# Homburg Linux Website
[Public Website](https://homburglinux.com)

[Admin Documentation](https://homburglinux.com/admin.html)

## Publishing an admin guide

Edit the relevant product manual, such as `admin-support.html`. Paste a block like this inside the appropriate `<section data-topic="...">` in `#guides`. Replace the example text and use the same unique, lowercase, hyphenated ID in both places. Keep the ID stable after publication so bookmarks still work.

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

For a chapter, copy a section with a unique anchor and update its heading and guides. To add a product, copy an existing product manual to `admin-product.html`, give its main element a unique `data-product` key and add a matching product card in `admin.html`. Give every guide a site-wide unique ID. Use `#guide-id` for links in the same manual and `admin-product.html#guide-id` for another manual.

Run `node tools/index-guides.mjs` from the website directory after changing guide content. This updates `guide-index.js` for hub search and older bookmarks. The utility runs locally and requires no packages. Product pages build their own chapter navigation and local search directly from the HTML.

Open the product page with `#my-task`, search for a phrase from the guide in the hub, and verify the steps on a pilot machine. Publish the edited HTML, new assets and refreshed `guide-index.js` together. The hosted site needs only static files.
