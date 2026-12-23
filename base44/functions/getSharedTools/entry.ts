import { createClientFromRequest } from 'npm:@base44/sdk';

const SAFE_TOOL_FIELDS = [
  'id', 'name', 'url', 'description', 'detailedDescription', 'category',
  'customCategory', 'masteryLevel', 'learningPriority', 'pricing',
  'subscriptionType', 'operationalStatus', 'subscriptionPlans', 'priceUSD',
  'priceILS', 'timeSavingsHours', 'directRevenue', 'roiPercentage',
  'roiDisplay', 'features', 'integrations', 'tags', 'rating', 'popularity',
  'isFavorite', 'hasSubscription', 'logo', 'screenshots', 'videoDemo',
  'useCases', 'prosAndCons', 'targetAudience', 'languagesSupported',
  'platforms', 'notes', 'sortOrder', 'aiGenerated'
];

function pickSafeTool(tool) {
  return Object.fromEntries(
    SAFE_TOOL_FIELDS
      .filter((field) => Object.prototype.hasOwnProperty.call(tool, field))
      .map((field) => [field, tool[field]])
  );
}

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch(() => null);
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const { token } = await req.json();
    const normalizedToken = String(token || '').trim();
    if (normalizedToken.length < 8 || normalizedToken.length > 256) {
      return Response.json({ error: 'Invalid share token' }, { status: 400 });
    }

    const links = await base44.asServiceRole.entities.ShareLink.filter({
      token: normalizedToken,
      isActive: true,
    });
    const shareLink = links[0];
    if (!shareLink) return Response.json({ error: 'Share link not found' }, { status: 404 });

    const tools = [];
    for (const toolId of shareLink.toolIds || []) {
      const matches = await base44.asServiceRole.entities.AiTool.filter({ id: toolId });
      const tool = matches[0];
      if (tool && tool.created_by_id === shareLink.created_by_id) {
        tools.push(pickSafeTool(tool));
      }
    }

    return Response.json({
      shareLink: {
        title: shareLink.title || '',
        targetType: shareLink.targetType,
        permission: shareLink.permission,
      },
      tools,
    });
  } catch (error) {
    console.error('getSharedTools failed', error);
    return Response.json({ error: 'Unable to load shared tools' }, { status: 500 });
  }
});
