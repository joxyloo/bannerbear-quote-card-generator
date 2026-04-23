const shareBtn    = document.getElementById('share-quote-btn');
const backdrop    = document.getElementById('modal-backdrop');
const modalClose  = document.getElementById('modal-close');
const cardImg     = document.getElementById('card-img');
const cardPreview = document.getElementById('card-preview');
const cardText    = document.getElementById('card-text');
const btnCopy     = document.getElementById('btn-copy');
const btnShare    = document.getElementById('btn-share');

const API_ENDPOINT = 'http://localhost:3000/generate-quote-card';
const BLOG_URL     = 'https://yourblog.com';

let currentQuote = '';

// Show the floating button whenever the user selects text
document.addEventListener('mouseup', (e) => {
  if (e.target.closest('#share-quote-btn') || e.target.closest('#modal-backdrop')) return;

  setTimeout(() => {
    const sel  = window.getSelection();
    const text = sel ? sel.toString().trim() : '';

    if (text.length > 10) {
      const range = sel.getRangeAt(0);
      const rect  = range.getBoundingClientRect();

      // Position the button just above the selected text
      shareBtn.style.top  = (rect.top  + window.scrollY - 44) + 'px';
      shareBtn.style.left = (rect.left + rect.width / 2 - shareBtn.offsetWidth / 2) + 'px';
      shareBtn.style.display = 'block';
      shareBtn.dataset.quote  = text;
    } else {
      shareBtn.style.display = 'none';
    }
  }, 10);
});

// Hide the button when clicking elsewhere
document.addEventListener('mousedown', (e) => {
  if (!e.target.closest('#share-quote-btn') && !e.target.closest('#modal-backdrop')) {
    shareBtn.style.display = 'none';
  }
});

// Handle the share button click
shareBtn.addEventListener('click', async () => {
  currentQuote = shareBtn.dataset.quote || '';
  shareBtn.classList.add('loading');
  shareBtn.textContent = 'Generating...';
  shareBtn.disabled = true;

  try {
    const response = await fetch(API_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        quoteText:   currentQuote,
        quoteSource: document.title,
      }),
    });
    const data = await response.json();
    const imageUrl = data.imageUrl;

    // Show the image from Bannerbear if we got a URL; fall back to the CSS card
    if (imageUrl) {
      cardImg.src = imageUrl;
      cardImg.style.display = 'block';
      cardPreview.style.display = 'none';
    } else {
      const displayQuote = currentQuote.length > 180
        ? currentQuote.slice(0, 180) + '…'
        : currentQuote;
      cardText.textContent = displayQuote;
      cardImg.style.display = 'none';
      cardPreview.style.display = 'block';
    }

    shareBtn.style.display = 'none';
    backdrop.classList.add('open');

    // Wire up the share buttons with the real image URL
    btnShare.onclick = () => {
      const tweet = encodeURIComponent(`"${currentQuote}"\n\n${BLOG_URL}`);
      window.open(`https://twitter.com/intent/tweet?text=${tweet}`, '_blank');
    };

    btnCopy.onclick = () => {
      navigator.clipboard.writeText(imageUrl).then(() => {
        btnCopy.textContent = 'Copied!';
        setTimeout(() => { btnCopy.textContent = 'Copy image link'; }, 2000);
      });
    };

  } catch (err) {
    console.error('Error generating quote card:', err);
    alert('Something went wrong. Please try again!');
  } finally {
    shareBtn.classList.remove('loading');
    shareBtn.textContent = 'Share as quote card';
    shareBtn.disabled = false;
  }
});

// Close the modal
modalClose.addEventListener('click', () => backdrop.classList.remove('open'));
backdrop.addEventListener('click', (e) => {
  if (e.target === backdrop) backdrop.classList.remove('open');
});