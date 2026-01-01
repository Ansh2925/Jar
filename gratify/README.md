# Gratify - Digital Gratitude Jar

A beautiful, interactive 3D gratitude journaling application built with Next.js, React Three Fiber, and modern web technologies.

## 🚀 Features

- **3D Interactive Jar**: Experience your gratitude in an immersive 3D environment
- **Multiple Note Types**: Express gratitude with different note styles (square, star, heart, cloud)
- **Customizable Themes**: Choose from various jar themes (classic, metallic, glass, ceramic)
- **Smooth Animations**: Physics-based animations with floating note effects
- **Responsive Design**: Works seamlessly across all devices
- **Progress Tracking**: Watch your jar fill up as you add more gratitude notes
- **State Management**: Persistent storage with Zustand
- **Accessibility**: Respects user preferences for reduced motion

## 🛠️ Tech Stack

- **Framework**: Next.js 15 (App Router)
- **UI**: React + Tailwind CSS
- **3D Graphics**: Three.js + @react-three/fiber + @react-three/drei
- **Animations**: Framer Motion + @use-gesture/react
- **State Management**: Zustand with persistence
- **HTTP Client**: Axios
- **Language**: TypeScript
- **Styling**: Tailwind CSS with custom themes

## 📁 Project Structure

```
/gratify
├── src/
│   ├── app/                    # Next.js App Router pages
│   │   ├── dashboard/          # Main dashboard with 3D jar
│   │   ├── features/           # Features showcase
│   │   ├── pricing/            # Pricing plans
│   │   ├── gallery/            # Community gallery
│   │   ├── admin/              # Admin dashboard
│   │   ├── layout.tsx          # Root layout
│   │   └── page.tsx            # Landing page
│   ├── components/
│   │   ├── three/              # 3D components
│   │   │   ├── JarCanvas.tsx   # Main 3D canvas wrapper
│   │   │   ├── JarModel.tsx    # 3D jar model
│   │   │   ├── FloatingNotes.tsx # Animated note instances
│   │   │   └── LightsAndEnv.tsx # Lighting setup
│   │   ├── ui/                 # UI components
│   │   │   ├── NavBar.tsx      # Navigation
│   │   │   ├── HeroCopy.tsx    # Landing hero section
│   │   │   └── CTAJarButton.tsx # Call-to-action button
│   │   ├── forms/
│   │   │   └── NoteComposer.tsx # Note creation form
│   │   └── dashboard/          # Dashboard-specific components
│   ├── hooks/                  # Custom React hooks
│   │   ├── useInertiaDrag.ts   # Drag physics with inertia
│   │   └── usePrefersReducedMotion.ts # Accessibility hook
│   ├── lib/                    # Utilities
│   │   ├── api.ts              # API client configuration
│   │   └── three-utils.ts      # 3D utility functions
│   ├── store/
│   │   └── useAppStore.ts      # Zustand state management
│   └── styles/
│       └── globals.css         # Global styles with custom animations
├── public/                     # Static assets
├── next.config.ts              # Next.js configuration
├── tailwind.config.js          # Tailwind CSS configuration
└── package.json                # Dependencies and scripts
```

## 🏃‍♂️ Getting Started

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd gratify
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```

4. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 🎨 Available Scripts

- `npm run dev` - Start development server with Turbopack
- `npm run build` - Build the application for production
- `npm run start` - Start the production server
- `npm run lint` - Run ESLint for code quality

## 🌟 Key Components

### JarCanvas
The main 3D visualization component that renders the gratitude jar with floating notes using React Three Fiber.

### NoteComposer
An interactive form for creating new gratitude notes with different types and themes.

### useAppStore
Centralized state management with Zustand, handling:
- User authentication state
- Jar collections and active jar
- Note management (CRUD operations)
- UI state (modals, loading states)
- Settings and preferences

### Three.js Utilities
Custom utilities for:
- Generating random positions for notes
- Creating different note geometries (square, star, heart, cloud)
- Material creation for different jar themes
- Animation helpers

## 🎯 Features Implemented

### ✅ Core Features
- [x] 3D jar visualization with Three.js
- [x] Interactive note creation and management
- [x] Multiple jar themes and note types
- [x] Responsive design with Tailwind CSS
- [x] State persistence with Zustand
- [x] Smooth animations with Framer Motion
- [x] Accessibility considerations
- [x] Landing page with hero section
- [x] Features showcase page
- [x] Pricing page with plans
- [x] Gallery page with community examples
- [x] Admin dashboard for management

### 🔄 Future Enhancements
- [ ] User authentication system
- [ ] Cloud synchronization
- [ ] Social sharing features
- [ ] Advanced analytics
- [ ] Mobile app versions
- [ ] Real GLB models for jars
- [ ] Sound effects and haptics
- [ ] Collaborative family jars

## 🎨 Design System

The application uses a custom design system built on Tailwind CSS:

- **Primary Colors**: Blue to Cyan gradient
- **Secondary Colors**: Various theme-based colors
- **Typography**: Geist Sans and Geist Mono fonts
- **Animations**: Custom floating and shimmer effects
- **Spacing**: Consistent 8px grid system

## 🔧 Development

### Adding New Note Types
1. Update the `Note` interface in `useAppStore.ts`
2. Add geometry creation in `three-utils.ts`
3. Update the note type selector in `NoteComposer.tsx`
4. Add material handling in `FloatingNotes.tsx`

### Adding New Jar Themes
1. Extend the theme type in `useAppStore.ts`
2. Add material creation in `three-utils.ts`
3. Update theme selector in dashboard
4. Add preview in gallery

## 📱 Responsive Design

The application is fully responsive with breakpoints:
- **Mobile**: < 768px
- **Tablet**: 768px - 1024px
- **Desktop**: > 1024px

## 🚀 Deployment

The application is ready for deployment on platforms like:
- Vercel (recommended for Next.js)
- Netlify
- AWS Amplify
- Traditional hosting with Node.js

### Build Process
```bash
npm run build
npm start
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- Three.js community for amazing 3D capabilities
- React Three Fiber team for seamless React integration
- Framer Motion for beautiful animations
- Tailwind CSS for rapid styling
- Zustand for simple state management

---

Built with ❤️ and gratitude
