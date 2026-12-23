import { createClientFromRequest } from 'npm:@base44/sdk';

const EDITABLE_FIELDS = [
  'name', 'url', 'description', 'detailedDescription', 'category',
  'customCategory', 'masteryLevel', 'learningPriority', 'pricing',
  'subscriptionType', 'operationalStatus', 'subscriptionPlans', 'priceUSD',
  'priceILS', 'timeSavingsHours', 'directRevenue', 'roiPercentage',
  'roiDisplay', 'features', 'integrations', 'tags', 'rating', 'popularity',
  'isFavorite', 'hasSubscription', 'logo', 'screenshots', 'videoDemo',
  'useCases', 'prosAndCons', 'targetAudience', 'languagesSupported',
  'platforms', 'notes', 'sortOrder', 'aiGenerated'
];

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch(() => null);
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { token, toolId, payload } = await req.json();
    const normalizedToken = String(token || '').trim();
    const normalizedToolId = String(toolId || '').trim();
    if (
      normalizedToken.length < 8 ||
      normalizedToken.length > 256 ||
      !normalizedToolId ||
      !payload ||
      typeof payload !== 'object' ||
      Array.isArray(payload)
    ) {
      return Response.json({ error: 'Invalid request' }, { status: 400 });
    }

    const links = await base44.asServiceRole.entities.ShareLink.filter({
      token: normalizedToken,
      isActive: true,
      permission: 'edit',
    });
    const shareLink = links[0];
    if (!shareLink || !(shareLink.toolIds || []).includes(normalizedToolId)) {
      return Response.json({ error: 'Edit permission denied' }, { status: 403 });
    }

    const matches = await base44.asServiceRole.entities.AiTool.filter({ id: normalizedToolId });
    const tool = matches[0];
    if (!tool || tool.created_by_id !== shareLink.created_by_id) {
      return Response.json({ error: 'Tool not found' }, { status: 404 });
    }

    const patch = Object.fromEntries(
      EDITABLE_FIELDS
        .filter((field) => Object.prototype.hasOwnProperty.call(payload, field))
        .map((field) => [field, payload[field]])
    );
    if (Object.keys(patch).length === 0) {
      return Response.json({ error: 'No editable fields supplied' }, { status: 400 });
    }

    await base44.asServiceRole.entities.AiTool.update(normalizedToolId, patch);
    return Response.json({ success: true });
  } catch (error) {
    console.error('updateSharedTool failed', error);
    return Response.json({ error: 'Unable to update shared tool' }, { status: 500 });
  }
});
