<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class WorkspaceSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $workspaces = [
            [
                'name' => 'Modern Office Suite A',
                'location' => 'Downtown Business District, New York',
                'capacity' => 8,
                'description' => 'A bright and spacious office suite with modern furnishings and great city views.',
                'amenities' => ['WiFi', 'Air Conditioning', 'Projector', 'Whiteboard', 'Coffee Machine', 'Parking'],
                'hourly_rate' => 45.00,
                'is_active' => true,
                'image_url' => 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=800',
            ],
            [
                'name' => 'Creative Studio B',
                'location' => 'Arts District, Los Angeles',
                'capacity' => 12,
                'description' => 'Open creative space perfect for brainstorming sessions and creative work.',
                'amenities' => ['WiFi', 'Natural Light', 'Art Supplies', 'Sound System', 'Kitchen'],
                'hourly_rate' => 35.00,
                'is_active' => true,
                'image_url' => 'https://images.unsplash.com/photo-1497215728101-856f4ea42174?w=800',
            ],
            [
                'name' => 'Tech Hub Conference Room',
                'location' => 'Silicon Valley, San Francisco',
                'capacity' => 15,
                'description' => 'High-tech conference room with all the latest technology for presentations.',
                'amenities' => ['WiFi', '4K Display', 'Video Conferencing', 'Wireless Charging', 'Climate Control'],
                'hourly_rate' => 65.00,
                'is_active' => true,
                'image_url' => 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=800',
            ],
            [
                'name' => 'Cozy Meeting Room C',
                'location' => 'Midtown, Manhattan',
                'capacity' => 6,
                'description' => 'Intimate meeting space perfect for small team discussions.',
                'amenities' => ['WiFi', 'TV Display', 'Coffee', 'Natural Light'],
                'hourly_rate' => 25.00,
                'is_active' => true,
                'image_url' => 'https://images.unsplash.com/photo-1551818255-e6e10975bc17?w=800',
            ],
            [
                'name' => 'Executive Boardroom',
                'location' => 'Financial District, Chicago',
                'capacity' => 20,
                'description' => 'Premium boardroom for executive meetings and important presentations.',
                'amenities' => ['WiFi', 'Premium Furniture', 'Catering Service', 'AV Equipment', 'Secretary Service'],
                'hourly_rate' => 85.00,
                'is_active' => true,
                'image_url' => 'https://images.unsplash.com/photo-1542744173-8e7e53415bb0?w=800',
            ],
            [
                'name' => 'Startup Workspace D',
                'location' => 'Tech Quarter, Austin',
                'capacity' => 10,
                'description' => 'Flexible workspace designed for startup teams and agile working.',
                'amenities' => ['WiFi', 'Standing Desks', 'Gaming Area', 'Snacks', 'Phone Booths'],
                'hourly_rate' => 30.00,
                'is_active' => true,
                'image_url' => 'https://images.unsplash.com/photo-1497366811353-6870744d04b2?w=800',
            ],
        ];

        foreach ($workspaces as $workspace) {
            \App\Models\Workspace::create($workspace);
        }
    }
}
