
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

afterEach(() => {
  cleanup();
});

// Mock authentication for isolated component testing
vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({
    user: {
      _id: 'test-user-123',
      name: 'Test User',
    },
    isAuthenticated: true,
  }),
}));

import ToolCard from './ToolCard';

const mockTool = {
  _id: 'tool123',
  name: 'Electric Drill',
  category: 'Power Tools',
  condition: 'Good',
  description: 'Cordless electric drill',
  owner: 'different-user-id',
  isAvailable: true,
};

function renderToolCard(tool = mockTool) {
  return render(
    <MemoryRouter>
      <ToolCard
        tool={tool}
        onUpdateTool={vi.fn()}
        onDeleteTool={vi.fn()}
      />
    </MemoryRouter>
  );
}

describe('ToolCard Component Unit Tests', () => {
  it('displays the tool name and description', () => {
    renderToolCard();

    expect(screen.getByText('Electric Drill')).toBeTruthy();
    expect(screen.getByText('Cordless electric drill')).toBeTruthy();
  });

  it('shows Available for an available tool', () => {
    renderToolCard();

    expect(screen.getByText('Available')).toBeTruthy();

    const borrowButton = screen.getByRole('button', {
      name: 'Request Tool',
    });

    expect(borrowButton.disabled).toBe(false);
  });

  it('disables borrowing when the tool is unavailable', () => {
    renderToolCard({
      ...mockTool,
      isAvailable: false,
    });

    expect(screen.getByText('Checked Out')).toBeTruthy();

    const borrowButton = screen.getByRole('button', {
      name: 'Unavailable',
    });

    expect(borrowButton.disabled).toBe(true);
  });
});
