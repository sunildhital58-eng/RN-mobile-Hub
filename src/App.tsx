import { useState } from "react";
import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { CartProvider } from "@/lib/cart-context";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CartSheet from "@/components/CartSheet";
import WelcomeModal from "@/components/WelcomeModal";
import StorePage from "@/pages/store";
import AdminPage from "@/pages/admin";
import NotFound from "@/pages/not-found";

const queryClient = new QueryClient();

function AppLayout() {
  const [cartOpen, setCartOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  return (
    <div className="min-h-screen flex flex-col">
      <Switch>
        {/* Admin at both /admin-portal (new) and /admin (legacy) */}
        <Route path="/admin-portal">
          <AdminPage />
        </Route>
        <Route path="/admin">
          <AdminPage />
        </Route>
        <Route path="/">
          <>
            <WelcomeModal />
            <Navbar onCartOpen={() => setCartOpen(true)} onSearch={setSearchQuery} />
            <main className="flex-1">
              <StorePage searchQuery={searchQuery} />
            </main>
            <Footer />
            <CartSheet open={cartOpen} onClose={() => setCartOpen(false)} />
          </>
        </Route>
        <Route component={NotFound} />
      </Switch>
    </div>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <CartProvider>
        <TooltipProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <AppLayout />
            <Toaster />
          </WouterRouter>
        </TooltipProvider>
      </CartProvider>
    </QueryClientProvider>
  );
}

export default App;
