import { esc, icon } from '../core/icons.js';
import { dialog, isAdFree, state } from '../core/state.js';
import { toast } from '../core/api.js';
import { computeRelation, memberMap } from '../core/relations.js';
import { modal, uiSelect } from '../core/ui.js';

export function findRelationModal(openPlans) {
  if (state.user && !isAdFree()) {
    openPlans();
    toast('Relationship Finder is included in Heritage Pack and Premium.');
    return;
  }
  const members = state.tree?.members || [];
  if (members.length < 2) { toast('Add at least two members to trace relationships.'); return; }
  const opts = members.map(m => ({ value: m.id, label: m.name }));
  const renderOutput = (aId, bId) => {
    const res = computeRelation(aId, bId);
    if (!res) return '';
    const map = memberMap();
    const aName = map.get(aId)?.name || '';
    const bName = map.get(bId)?.name || '';
    const chainHtml = res.stepEdges?.length
      ? '<div class="relation-chain">' + res.stepEdges.map((s, idx) =>
          (idx > 0 ? '<span class="relation-step-arrow">→ <em class="relation-step-chip">' + esc(s.rel) + '</em> →</span>' : '') +
          '<span class="relation-person-chip">' + esc(s.name) + '</span>'
        ).join('') + '</div>'
      : '';
    return '<div class="relation-result"><p class="relation-headline"><strong>' + esc(bName) + '</strong> is <strong>' + esc(aName) + '’s</strong></p>' +
      '<h3>' + esc(res.label) + '</h3>' + chainHtml + '</div>';
  };
  modal('Relationship finder', '<p class="modal-intro">Choose two family members to trace how they are connected.</p>' +
    '<label>From (anchor person)' + uiSelect('', opts, members[0].id, { id: 'rel-person-a', searchable: true }) + '</label>' +
    '<label>To (relative)' + uiSelect('', opts, members[1].id, { id: 'rel-person-b', searchable: true }) + '</label>' +
    '<div class="form-actions" style="margin-top:4px;margin-bottom:8px">' +
      '<button type="button" class="button outline" data-action="swap-relation-people">' + icon('merge', 14) + '<span>Swap direction</span></button>' +
    '</div>' +
    '<div id="relation-output">' + renderOutput(members[0].id, members[1].id) + '</div>');
  const updateRel = () => {
    const a = dialog.querySelector('#rel-person-a')?.value;
    const b = dialog.querySelector('#rel-person-b')?.value;
    const out = dialog.querySelector('#relation-output');
    if (out && a && b) out.innerHTML = renderOutput(a, b);
  };
  dialog.querySelectorAll('#rel-person-a, #rel-person-b').forEach(el => el.addEventListener('change', updateRel));
}
