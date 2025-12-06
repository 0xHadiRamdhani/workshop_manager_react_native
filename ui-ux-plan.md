# Rencana UI/UX untuk Workshop Manager

## Design Philosophy
- **Clean & Functional**: Interface yang bersih dan fokus pada fungsionalitas
- **Mobile-First**: Optimized untuk penggunaan di lapangan dengan satu tangan
- **Intuitive Navigation**: Alur yang mudah dipahami oleh user dengan berbagai level teknis
- **Quick Actions**: Akses cepat ke fungsi-fungsi utama
- **Visual Hierarchy**: Informasi penting ditampilkan dengan jelas

## Color Palette (Tema Bengkel Motor)
```typescript
const WorkshopColors = {
  // Primary Colors
  primary: '#FF6B35',      // Orange - Energi & Action
  primaryDark: '#E55A2B',   // Dark Orange
  secondary: '#004E89',    // Blue - Kepercayaan & Profesional
  secondaryDark: '#003B6B', // Dark Blue
  
  // Accent Colors
  accent: '#FFD23F',       // Yellow - Perhatian & Warning
  success: '#4CAF50',      // Green - Success & Complete
  error: '#F44336',        // Red - Error & Danger
  warning: '#FF9800',      // Orange - Warning
  
  // Neutral Colors
  background: '#F5F5F5',   // Light Gray Background
  surface: '#FFFFFF',      // White Surface
  text: '#212121',         // Dark Gray Text
  textSecondary: '#757575', // Light Gray Text
  border: '#E0E0E0',       // Border Color
  
  // Status Colors
  statusNew: '#2196F3',         // Blue
  statusInProgress: '#FF9800',   // Orange
  statusWaiting: '#9C27B0',     // Purple
  statusCompleted: '#4CAF50',   // Green
  statusPickedUp: '#607D8B',    // Gray
};
```

## Navigation Structure

### 1. Authentication Flow
```
Login Screen → Dashboard (Role-based)
   ↓
Register Screen (Admin only)
```

### 2. Main Navigation (Tab Navigation)
**For Admin:**
- 🏠 Dashboard (Home)
- 👥 Customers
- 🔧 Service Orders
- 📦 Inventory
- 👨‍🔧 Mechanics
- 📊 Reports

**For Mechanic:**
- 🏠 Dashboard (Home)
- 🔧 My Tasks
- 📋 Service History
- 👤 Profile

### 3. Screen Details

#### A. Login Screen
```typescript
// app/(auth)/login.tsx
Components:
- App Logo & Title
- Username Input
- Password Input
- Login Button
- Forgot Password Link
- Version Info
```

**Design Elements:**
- Background gradient: Blue to Orange
- Card-based form di tengah
- Large touch targets untuk mobile
- Remember me checkbox
- Loading state saat login

#### B. Dashboard Screen
```typescript
// app/(tabs)/dashboard.tsx
Components:
- Header with User Info & Notifications
- Quick Stats Cards (4 cards)
- Recent Activities List
- Quick Action Buttons
- Charts (Revenue & Orders)
```

**Stats Cards:**
1. Total Service Orders (Hari ini)
2. Pending Orders
3. Revenue (Hari ini)
4. Low Stock Alerts

**Quick Actions:**
- New Service Order
- Add Customer
- Check Inventory
- View Reports

#### C. Customers Screen
```typescript
// app/(tabs)/customers.tsx
Components:
- Search Bar
- Filter Options (A-Z, Recent, Active)
- Customer List (Card-based)
- Floating Action Button (+)
- Customer Detail Modal
```

**Customer Card:**
- Name & Phone
- Number of Motorcycles
- Last Service Date
- Total Orders
- Quick Actions (Call, Message, View)

#### D. Service Orders Screen
```typescript
// app/(tabs)/service-orders.tsx
Components:
- Status Filter Tabs (All, New, In Progress, Completed)
- Search & Advanced Filter
- Service Order List
- Floating Action Button (+)
- Order Detail Screen
```

**Service Order Card:**
- SO Number
- Customer Name
- Motorcycle Details
- Status Badge (with color)
- Estimated Completion
- Total Amount
- Assigned Mechanic

#### E. Inventory Screen
```typescript
// app/(tabs)/inventory.tsx
Components:
- Search Bar
- Category Filter
- Stock Status Filter (All, Low Stock, Out of Stock)
- Parts List (Card-based)
- Floating Action Button (+)
- Part Detail Screen
```

**Part Card:**
- Part Name & SKU
- Current Stock (with color indicator)
- Unit Price
- Category
- Quick Update Stock Button

#### F. Add/Edit Forms Design
**Common Form Elements:**
- Section Headers
- Input Fields with Icons
- Dropdown Pickers
- Date Pickers
- Photo Upload (for motorcycle/parts)
- Save/Cancel Buttons
- Validation Messages

## Component Library Plan

### 1. Custom Components
```typescript
// components/ui/
- WorkshopCard.tsx          // Card dengan shadow & border radius
- WorkshopButton.tsx        // Button dengan theme colors
- WorkshopInput.tsx         // Input dengan validation states
- WorkshopBadge.tsx         // Status badges dengan colors
- WorkshopHeader.tsx        // Screen headers
- WorkshopLoading.tsx       // Loading indicators
- WorkshopEmptyState.tsx    // Empty state illustrations
- WorkshopErrorBoundary.tsx // Error handling
```

### 2. Form Components
```typescript
// components/forms/
- CustomerForm.tsx          // Add/Edit customer
- MotorcycleForm.tsx        // Add/Edit motorcycle
- ServiceOrderForm.tsx      // Create service order
- PartForm.tsx             // Add/Edit inventory
- PaymentForm.tsx          // Record payment
```

### 3. List Components
```typescript
// components/lists/
- CustomerList.tsx         // Customer list with search
- ServiceOrderList.tsx     // SO list with filters
- InventoryList.tsx        // Parts list with stock
- ActivityList.tsx         // Recent activities
```

## Screen Flow Examples

### 1. New Service Order Flow
```
Dashboard → New Service Order
   ↓
Select Customer (Search/Add New)
   ↓
Select Motorcycle (or Add New)
   ↓
Enter Complaint & Service Type
   ↓
Add Service Items (Jasa + Parts)
   ↓
Assign Mechanic (Admin only)
   ↓
Set Estimated Completion
   ↓
Review & Create Order
   ↓
Success → View Order Detail
```

### 2. Payment Recording Flow
```
Service Order Detail → Record Payment
   ↓
Enter Payment Amount
   ↓
Select Payment Method
   ↓
Add Reference Number (if transfer)
   ↓
Add Notes (optional)
   ↓
Confirm Payment
   ↓
Update Order Status (if fully paid)
   ↓
Generate Invoice (optional)
```

### 3. Stock Update Flow
```
Inventory → Part Detail → Update Stock
   ↓
Enter Quantity Change
   ↓
Select Transaction Type (In/Out)
   ↓
Add Reference (SO Number if out)
   ↓
Add Notes (optional)
   ↓
Confirm Update
   ↓
Check Updated Stock Level
```

## Responsive Design Considerations

### 1. Mobile (Phone)
- Single column layout
- Large touch targets (min 44px)
- Swipe gestures for actions
- Bottom sheet for filters
- Collapsible sections

### 2. Tablet
- Two column layout untuk list-detail view
- Side navigation drawer
- Larger cards dengan lebih banyak info
- Drag & drop untuk beberapa fitur

### 3. Accessibility
- High contrast mode support
- Large text support
- Screen reader compatibility
- Voice input untuk search
- Keyboard navigation support

## Animation & Transitions

### 1. Screen Transitions
- Slide from right (push)
- Slide to left (pop)
- Fade untuk modal
- Scale untuk dialogs

### 2. Micro-interactions
- Button press effects
- Card hover effects
- Loading skeletons
- Success/error animations
- Pull to refresh

### 3. Status Animations
- Progress bars untuk upload
- Pulse animation untuk notifications
- Shake untuk validation errors
- Bounce untuk success states

## Error Handling UI

### 1. Network Errors
- Offline indicator
- Retry mechanisms
- Cached data fallback
- Sync status indicator

### 2. Validation Errors
- Inline validation messages
- Field highlighting
- Error summary
- Success confirmations

### 3. Empty States
- Illustrations untuk empty lists
- Helpful messages
- Action suggestions
- Tutorial hints

## Performance Optimization

### 1. List Performance
- Virtualization untuk long lists
- Lazy loading untuk images
- Memoization untuk expensive renders
- Pagination untuk large datasets

### 2. Image Optimization
- Responsive image sizes
- Lazy loading
- Cache strategies
- Compression

### 3. Bundle Optimization
- Code splitting
- Dynamic imports
- Tree shaking
- Asset optimization

## Security Considerations

### 1. Data Protection
- Sensitive data masking
- Secure input handling
- Session timeout
- Auto-logout

### 2. Access Control
- Role-based UI rendering
- Protected routes
- Permission checks
- Audit logging

## Testing Strategy

### 1. Visual Testing
- Screenshot comparisons
- Responsive testing
- Cross-platform testing
- Accessibility testing

### 2. User Testing
- Usability testing
- A/B testing untuk UI elements
- Performance testing
- Error scenario testing