# e-Tix - Bus Ticketing Platform

A modern, web-based bus ticketing platform that connects passengers, bus operators, and administrators through a seamless digital experience.

## Features

### 👤 Passenger Features (Guest User)
- **Homepage Search**: Search for buses by route and date without login
- **Bus Selection**: View available buses with details (time, price, features, seats)
- **Guest Booking**: Simple booking flow without registration
- **Multiple Payment Methods**: Telebirr, CBE Birr, M-Pesa, and other banks
- **E-Ticket with QR Code**: Digital tickets delivered instantly
- **Download/Print**: Save tickets for offline access

### 🚌 Bus Operator Features
- **Dashboard**: View bookings, revenue, and analytics
- **Route & Schedule Management**: Add and manage bus routes and schedules
- **Fleet Management**: Manage buses and seat plans
- **Seat Blocking**: Block broken seats or customize seat maps
- **Ticket Verification**: Scan QR codes or enter ticket numbers to verify passengers
- **Analytics**: View bookings, revenue reports, and passenger data

### 👨‍💼 Administrator Features
- **Operator Approval**: Review and approve bus operator registration requests
- **System Management**: Oversee all platform activities
- **Commission Dashboard**: Track commissions and mark payments as settled
- **Finance Reports**: View total revenue, bookings, and platform statistics
- **Access Control**: Manage operator access and permissions

## Tech Stack

- **Frontend**: Next.js 16 (App Router) + React 19 + TypeScript
- **Styling**: Tailwind CSS
- **QR Codes**: react-qr-code
- **Data**: Mock data (for development and testing)

## Getting Started

### Prerequisites

- Node.js 18+ installed
- npm or yarn package manager

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd e-Tix
```

2. Install dependencies:
```bash
npm install
```

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

## Project Structure

```
e-Tix/
├── app/
│   ├── admin/              # Admin dashboard pages
│   ├── api/                # API routes
│   ├── booking/            # Passenger booking flow
│   ├── operator/           # Operator dashboard pages
│   ├── payment/            # Payment page
│   ├── ticket/             # Ticket display page
│   ├── globals.css         # Global styles
│   ├── layout.tsx          # Root layout
│   └── page.tsx            # Homepage
├── components/             # Reusable components
├── data/
│   └── mockData.ts         # Mock data for testing
├── types/
│   └── index.ts            # TypeScript type definitions
└── public/                 # Static assets
```

## Usage

### As a Passenger
1. Visit the homepage
2. Select origin, destination, and travel date
3. Click "Search Bus"
4. Select a bus from the results
5. Fill in passenger information
6. Choose payment method and complete payment
7. View and download your e-ticket with QR code

### As a Bus Operator
1. Navigate to `/operator`
2. View dashboard with bookings and revenue
3. Manage schedules at `/operator/schedules`
4. Manage fleet and seat plans at `/operator/fleet`
5. Verify tickets at `/operator/verify`

### As an Administrator
1. Navigate to `/admin`
2. View platform overview and statistics
3. Approve/reject operator registrations
4. Manage commissions and payments
5. Monitor platform activity

## Mock Data

The platform currently uses mock data stored in `data/mockData.ts` for testing purposes. This includes:
- Routes (Addis Ababa ↔ Dire Dawa, Hawassa, Bahir Dar, Mekelle)
- Bus operators (Selam Bus Lines, Sky Bus Transport)
- Buses with different capacities and features
- Sample schedules and bookings
- Test tickets and commissions

## Development Notes

- All data is stored in memory (mock data)
- In production, this should be replaced with MongoDB or another database
- Payment processing is simulated - integrate with real payment gateways for production
- QR code verification works with mock ticket data

## Future Enhancements

- Real-time seat availability updates
- User authentication and accounts
- Mobile app integration
- Email/SMS notifications
- Advanced analytics and reporting
- Multi-language support
- Integration with real payment gateways
- Database integration (MongoDB)

## License

This project is for demonstration purposes.

