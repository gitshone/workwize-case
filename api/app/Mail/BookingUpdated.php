<?php

namespace App\Mail;

use App\Models\Booking;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class BookingUpdated extends Mailable
{
    use Queueable, SerializesModels;

    public $booking;

    public $changes;

    /**
     * Create a new message instance.
     */
    public function __construct(Booking $booking, array $changes = [])
    {
        $this->booking = $booking;
        $this->changes = $changes;
    }

    /**
     * Get the message envelope.
     */
    public function envelope(): Envelope
    {
        return new Envelope(
            subject: 'Booking Updated - '.$this->booking->workspace->name,
        );
    }

    /**
     * Get the message content definition.
     */
    public function content(): Content
    {
        return new Content(
            view: 'emails.booking-updated',
            with: [
                'booking' => $this->booking,
                'user' => $this->booking->user,
                'workspace' => $this->booking->workspace,
                'changes' => $this->changes,
            ],
        );
    }
}
