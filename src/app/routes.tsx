import { createBrowserRouter, Navigate } from "react-router";
import Root from "./Root";
import OnboardingFlow from "./OnboardingFlow";
import Feed from "./Feed";
import LandingPage from "./LandingPage";
import ProfilePage from "./ProfilePage";
import OtherUserProfilePage from "./OtherUserProfilePage";
import MessagesPage from "./MessagesPage";
import MatchesPage from "./MatchesPage";
import MatchRevealPage from "./MatchRevealPage";
import SettingsPage from "./SettingsPage";
import SuggestedPage from "./SuggestedPage";
import RoomsPage from "./RoomsPage";
import RoomPage from "./RoomPage";
import NotFound from "./NotFound";
import AuthPage from "./AuthPage";
import AuthCallback from "./AuthCallback";
import ProtectedRoute from "./ProtectedRoute";
import AdminRoute from "./AdminRoute";
import AdminLayout from "./admin/AdminLayout";
import AdminHomePage from "./admin/AdminHomePage";
import AdminOnboardingPage from "./admin/AdminOnboardingPage";
import AdminRecommendationsPage from "./admin/AdminRecommendationsPage";
import AdminReviewPage from "./admin/AdminReviewPage";
import AdminEventsPage from "./admin/AdminEventsPage";
import ErrorBoundary from "./ErrorBoundary";
import OnboardingPrototypePage from "./OnboardingPrototypePage";
import PrototypePage from "./PrototypePage";
import FeedbackStatesPage from "./FeedbackStatesPage";
import { AuthPage as PrototypeAuthPage } from "./screens/authPage";
import EmailsPrototypePage from "./EmailsPrototypePage";
import AdminConnectionsPage from "./AdminConnectionsPage";
import AdminMembersPage from "./AdminMembersPage";
import AdminSolutionsPage from "./AdminSolutionsPage";
import { DemoGateRoute } from "./screens/demoGate";

const baseUrl = import.meta.env.BASE_URL;
const routerOptions = baseUrl === "/" ? undefined : { basename: baseUrl.replace(/\/$/, "") };

// Router configuration for Relethe app
export const router = createBrowserRouter([
  // Every prototype page sits behind the demo door (screens/demoGate.tsx).
  {
    Component: DemoGateRoute,
    children: [
      // THE PROTOTYPE: the pitch build, fully populated from crafted personas,
      // outside the live app's sign-in. It shares the design system and the
      // screens with the live app and nothing else (HANDOFF.md, "Two
      // environments"). The website's landing page is "/" below.
      {
        path: "/prototype",
        Component: PrototypePage,
        ErrorBoundary,
      },
      {
        path: "/prototype/onboarding",
        Component: OnboardingPrototypePage,
        ErrorBoundary,
      },
      // The same screen both ways round. Sign up leads to the onboarding above.
      { path: "/prototype/sign-in", Component: PrototypeAuthPage, ErrorBoundary },
      { path: "/prototype/sign-up", Component: PrototypeAuthPage, ErrorBoundary },
      // The emails that go with a match, to look at. Nothing is sent.
      { path: "/prototype/emails", Component: EmailsPrototypePage, ErrorBoundary },
      // The team's side: who should meet, and what went wrong.
      { path: "/prototype/admin", element: <Navigate to="/prototype/admin/connections" replace /> },
      { path: "/prototype/admin/connections", Component: AdminConnectionsPage, ErrorBoundary },
      { path: "/prototype/admin/solutions", Component: AdminSolutionsPage, ErrorBoundary },
      { path: "/prototype/admin/connections/members/:who?", element: <AdminMembersPage at="connections" />, ErrorBoundary },
      { path: "/prototype/admin/solutions/members/:who?", element: <AdminMembersPage at="solutions" />, ErrorBoundary },
      // Every feedback state (empty, error, success, coming soon...) with its
      // illustration, for review.
      {
        path: "/prototype/states",
        Component: FeedbackStatesPage,
        ErrorBoundary,
      },
    ],
  },
  {
    path: "/",
    Component: Root,
    ErrorBoundary,
    children: [
      { 
        index: true, 
        Component: LandingPage 
      },
      {
        path: "auth",
        Component: AuthPage,
      },
      {
        path: "auth/callback",
        Component: AuthCallback,
      },
      {
        Component: ProtectedRoute,
        children: [
          { path: "onboarding", Component: OnboardingFlow },
          { path: "feed", Component: Feed },
          { path: "profile", Component: ProfilePage },
          { path: "user/:username", Component: OtherUserProfilePage },
          { path: "messages", Component: MessagesPage },
          { path: "matches", Component: MatchesPage },
          { path: "matches/:id", Component: MatchRevealPage },
          { path: "suggested", Component: SuggestedPage },
          { path: "settings", Component: SettingsPage },
          { path: "rooms", Component: RoomsPage },
          { path: "rooms/:id", Component: RoomPage },
        ],
      },
      {
        Component: AdminRoute,
        children: [
          {
            path: "mvp",
            Component: AdminLayout,
            ErrorBoundary,
            children: [
              {
                index: true,
                Component: AdminHomePage,
              },
              {
                path: "onboarding",
                Component: AdminOnboardingPage,
              },
              {
                path: "recommendations",
                Component: AdminRecommendationsPage,
              },
              {
                path: "admin",
                Component: AdminReviewPage,
              },
              {
                path: "events",
                Component: AdminEventsPage,
              },
            ],
          },
        ],
      },
      // Old addresses, kept so saved links still land.
      { path: "connect", element: <Navigate to="/suggested" replace /> },
      { path: "communities", element: <Navigate to="/rooms" replace /> },
      { path: "community/:id", element: <Navigate to="/rooms" replace /> },
      { path: "mvp/connect", element: <Navigate to="/mvp/recommendations" replace /> },
      { path: "trial", element: <Navigate to="/mvp" replace /> },
      { path: "trial/*", element: <Navigate to="/mvp" replace /> },
      {
        path: "*",
        Component: NotFound
      }
    ],
  },
],
routerOptions);
