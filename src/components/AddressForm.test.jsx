import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import AddressForm from './AddressForm.jsx';

// AddressAutocompleteInput pulls in the Places library through this hook;
// returning null keeps it a plain input for the test.
vi.mock('@vis.gl/react-google-maps', () => ({ useMapsLibrary: () => null }));

describe('AddressForm', () => {
  it('keeps submit disabled until both fields are filled', async () => {
    const user = userEvent.setup();
    render(<AddressForm onSubmit={vi.fn()} isLoading={false} />);

    const button = screen.getByRole('button', { name: /find route/i });
    expect(button).toBeDisabled();

    await user.type(screen.getByLabelText(/pickup/i), 'Innocentre');
    expect(button).toBeDisabled();

    await user.type(screen.getByLabelText(/drop-off/i), 'Airport');
    expect(button).toBeEnabled();
  });

  it('submits the trimmed pickup and drop-off values', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();
    render(<AddressForm onSubmit={onSubmit} isLoading={false} />);

    await user.type(screen.getByLabelText(/pickup/i), '  Innocentre  ');
    await user.type(screen.getByLabelText(/drop-off/i), '  Airport  ');
    await user.click(screen.getByRole('button', { name: /find route/i }));

    expect(onSubmit).toHaveBeenCalledWith('Innocentre', 'Airport');
  });

  it('shows a loading label and blocks submission while loading', () => {
    render(<AddressForm onSubmit={vi.fn()} isLoading />);
    const button = screen.getByRole('button', { name: /finding route/i });
    expect(button).toBeDisabled();
  });
});
