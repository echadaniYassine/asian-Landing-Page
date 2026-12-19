import { describe, expect, it, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../App';

function setup() {
  localStorage.setItem('asian-taste-lang', 'en');
  localStorage.setItem('asian-taste-theme', 'dark');
  const user = userEvent.setup();
  render(<App />);
  return user;
}

describe('Asian Taste landing page', () => {
  it('renders the hero and says the site is a demo', () => {
    setup();
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('AsianTaste');
    expect(screen.getByText(/Asian Taste is not a real restaurant/)).toBeInTheDocument();
  });

  it('switches to French and back', async () => {
    const user = setup();
    const group = screen.getAllByRole('group', { name: 'Language' })[0];
    await user.click(within(group).getByRole('button', { name: 'fr' }));
    expect(screen.getByText('Notre menu signature')).toBeInTheDocument();
    expect(document.documentElement.lang).toBe('fr');
    const groupFr = screen.getAllByRole('group', { name: 'Langue' })[0];
    await user.click(within(groupFr).getByRole('button', { name: 'en' }));
    expect(screen.getByText('Our signature menu')).toBeInTheDocument();
  });

  it('toggles the theme on the html element', async () => {
    const user = setup();
    expect(document.documentElement.dataset.theme).toBe('dark');
    await user.click(screen.getByRole('button', { name: 'Switch to light theme' }));
    expect(document.documentElement.dataset.theme).toBe('light');
    expect(localStorage.getItem('asian-taste-theme')).toBe('light');
  });

  it('filters the menu by category', async () => {
    const user = setup();
    expect(screen.getAllByRole('article')).toHaveLength(6);
    await user.click(screen.getByRole('button', { name: 'Nigiri & Sashimi' }));
    const names = screen.getAllByRole('article').map((a) => within(a).getByRole('heading').textContent);
    expect(names).toEqual(['Nigiri Combo', 'Sashimi Platter', 'Chirashi Bowl']);
  });

  it('sends the contact form and shows a success message', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true });
    vi.stubGlobal('fetch', fetchMock);
    const user = setup();
    await user.type(screen.getByLabelText('Full name'), 'Sara');
    await user.type(screen.getByLabelText('Email address'), 'sara@example.com');
    await user.type(screen.getByLabelText('Your message'), 'Hello');
    await user.click(screen.getByRole('button', { name: 'Send message' }));
    expect(fetchMock).toHaveBeenCalledWith('https://formspree.io/f/xldekvpq', expect.objectContaining({ method: 'POST' }));
    expect(await screen.findByText('Message sent successfully!')).toBeInTheDocument();
    vi.unstubAllGlobals();
  });

  it('shows an error when the form fails', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 500 }));
    const user = setup();
    await user.type(screen.getByLabelText('Full name'), 'Sara');
    await user.type(screen.getByLabelText('Email address'), 'sara@example.com');
    await user.type(screen.getByLabelText('Your message'), 'Hello');
    await user.click(screen.getByRole('button', { name: 'Send message' }));
    expect(await screen.findByText(/There was an error/)).toBeInTheDocument();
    vi.unstubAllGlobals();
  });
});
