import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { CreatePinForm } from './CreatePinForm';

const mutateAsyncUpload = vi.fn();
const mutateAsyncCreate = vi.fn();

vi.mock('@pins/api-client', () => ({
  useUploadImage: () => ({
    mutateAsync: mutateAsyncUpload,
    isPending: false,
  }),
  useCreatePin: () => ({
    mutateAsync: mutateAsyncCreate,
    isPending: false,
  }),
}));

vi.mock('react-router-dom', () => ({
  useNavigate: () => vi.fn(),
}));

vi.mock('@/shared/hooks/useNetworkStatus', () => ({
  useNetworkStatus: () => true,
}));

describe('CreatePinForm', () => {
  beforeEach(() => {
    mutateAsyncUpload.mockReset();
    mutateAsyncCreate.mockReset();
  });

  it('shows image error when submitting without an image', async () => {
    const user = userEvent.setup();

    render(<CreatePinForm />);

    const form = document.getElementById('create-pin-form') as HTMLFormElement;
    await user.click(form);
    form.requestSubmit();

    expect(
      await screen.findByText('Please choose an image to upload'),
    ).toBeInTheDocument();
  });

  it('shows title error when image selected but title is empty', async () => {
    const user = userEvent.setup();
    const file = new File(['pixels'], 'pin.png', { type: 'image/png' });

    render(<CreatePinForm />);

    const input = document.getElementById(
      'create-pin-file-input',
    ) as HTMLInputElement;
    await user.upload(input, file);

    const form = document.getElementById('create-pin-form') as HTMLFormElement;
    form.requestSubmit();

    expect(await screen.findByText('Please add a title')).toBeInTheDocument();
  });

  it('submits upload and create mutations when valid', async () => {
    const user = userEvent.setup();
    const file = new File(['pixels'], 'pin.png', { type: 'image/png' });

    mutateAsyncUpload.mockResolvedValue({
      imageUrl: '/uploads/pin.png',
      width: 400,
      height: 600,
    });
    mutateAsyncCreate.mockResolvedValue({ id: 'new-pin-id' });

    render(<CreatePinForm />);

    const input = document.getElementById(
      'create-pin-file-input',
    ) as HTMLInputElement;
    await user.upload(input, file);
    await user.type(screen.getByPlaceholderText('Add a title'), 'My Title');

    const form = document.getElementById('create-pin-form') as HTMLFormElement;
    form.requestSubmit();

    await waitFor(() => {
      expect(mutateAsyncUpload).toHaveBeenCalled();
    });
    await waitFor(() => {
      expect(mutateAsyncCreate).toHaveBeenCalledWith(
        expect.objectContaining({
          title: 'My Title',
          imageUrl: '/uploads/pin.png',
        }),
      );
    });
  });
});
