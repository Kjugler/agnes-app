/**
 * Paid Stripe checkout is the only session-based ebook entitlement.
 * A missing session or an unpaid session does not entitle a download.
 * A zero amount is not, by itself, an entitlement.
 * A paid audiobook preorder includes the eBook only while that offer is enabled.
 */

const { audioPreorderIncludesEbook } = require('./audioEbookBenefit.cjs');

function paidCheckoutEntitlesEbook(session, productType) {
  if (!session || typeof session !== 'object') return false;
  if (session.payment_status !== 'paid') return false;
  if (productType === 'ebook' || productType === 'paperback') return true;
  return productType === 'audio_preorder' && audioPreorderIncludesEbook();
}

module.exports = {
  paidCheckoutEntitlesEbook,
};
