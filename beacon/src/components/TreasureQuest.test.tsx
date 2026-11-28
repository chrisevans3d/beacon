import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { FamilyMember } from '../types/family';
import { TreasureQuestProvider } from '../hooks/useTreasureQuest';
import { TreasureQuestCard, TreasureQuestView } from './TreasureQuest';

const members: FamilyMember[] = [
  { id: 'a', name: 'Child A', role: 'child', avatar: 'A', color: '#667733' },
  { id: 'b', name: 'Child B', role: 'child', avatar: 'B', color: '#445599' },
  { id: 'p', name: 'Parent', role: 'parent', avatar: 'P', color: '#444444', pin: '1234' },
];

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('Treasure Quest', () => {
  it('shares the chart balance with the dashboard and confirms a claim behind the existing parent PIN', async () => {
    const state = {
      revision: 0, participants: ['a', 'b'], starsPerTreasure: 15,
      balances: { a: 14, b: 2 },
      awards: [] as { memberId: string; date: string; category: string }[],
    };
    const fetchMock = vi.fn(async (_url: string, options?: RequestInit) => {
      if (options) {
        const action = JSON.parse(String(options.body));
        expect(action.revision).toBe(state.revision);
        state.revision += 1;
        if (action.type === 'award') {
          expect(action.earned).toBe(true);
          state.awards.push({ memberId: action.memberId, date: action.date, category: action.category });
          state.balances.a += 1;
        } else {
          expect(action.type).toBe('claim');
          expect(action.memberId).toBe('a');
          state.balances.a -= 15;
        }
      }
      return new Response(JSON.stringify(state), { headers: { 'Content-Type': 'application/json' } });
    });
    vi.stubGlobal('fetch', fetchMock);
    const openChild = vi.fn();
    render(<TreasureQuestProvider members={members} openChild={openChild}>
      <TreasureQuestCard />
      <TreasureQuestView preferredChild="a" onBack={() => {}} />
    </TreasureQuestProvider>);

    const widget = within(screen.getByRole('region', { name: 'Treasure Quest' }));
    const firstStar = await screen.findByRole('button', { name: 'Monday, Bedtime Hero' });
    expect(firstStar).toBeDisabled();
    fireEvent.click(widget.getByRole('button', { name: /Child B/ }));
    expect(openChild).toHaveBeenCalledWith('b');
    fireEvent.change(screen.getByLabelText('Parent PIN'), { target: { value: '1234' } });
    fireEvent.click(screen.getByRole('button', { name: 'Unlock editing' }));
    fireEvent.click(firstStar);
    expect(await widget.findByText('15/15 ★')).toBeInTheDocument();
    expect(firstStar).toHaveAttribute('aria-pressed', 'true');

    fireEvent.click(screen.getByRole('button', { name: 'Previous week' }));
    expect(firstStar).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Monday, Bedtime Hero' })).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(screen.getByRole('button', { name: 'This week' }));
    expect(screen.getByRole('button', { name: 'Monday, Bedtime Hero' })).toHaveAttribute('aria-pressed', 'true');

    fireEvent.click(screen.getByRole('button', { name: 'Claim Treasure' }));
    expect(state.balances.a).toBe(15);
    fireEvent.click(screen.getByRole('button', { name: /Confirm/ }));
    expect(await widget.findByText('0/15 ★')).toBeInTheDocument();
    expect(widget.getByText('2/15 ★')).toBeInTheDocument();
  });
});
