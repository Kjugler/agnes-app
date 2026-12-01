/**
 * Complimentary eBook included with a paid audiobook preorder.
 * Set AUDIO_PREORDER_INCLUDES_EBOOK=false to end the offer without removing the purchase path.
 * The audiobook order stays a single paid purchase. The eBook is not a second sale.
 */

const AUDIOBOOK_EXPECTED_BY = 'December 24, 2026';

function audioPreorderIncludesEbook(env = process.env) {
  const raw = env && env.AUDIO_PREORDER_INCLUDES_EBOOK;
  if (raw == null || String(raw).trim() === '') return true;
  const value = String(raw).trim().toLowerCase();
  return value !== 'false' && value !== '0' && value !== 'off' && value !== 'no';
}

module.exports = {
  AUDIOBOOK_EXPECTED_BY,
  audioPreorderIncludesEbook,
};
