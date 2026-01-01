import { BrowserRouter, Routes, Route } from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import MobileLayout from "./components/MobileLayout";
import Splash from "./pages/Splash";
import Library from "./pages/Library";
import Player from "./pages/Player";
import SearchPage from "./pages/SearchPage";
import EqualizerPage from "./pages/EqualizerPage";
import SettingsPage from "./pages/SettingsPage";
import PlaylistDetail from "./pages/PlaylistDetail";
import { AudioPlayerProvider } from "./context/AudioPlayerContext";

const queryClient = new QueryClient();

const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<Splash />} />
      <Route path="/library" element={<Library />} />
      <Route path="/playlist/:id" element={<PlaylistDetail />} />
      <Route path="/player" element={<Player />} />
      <Route path="/search" element={<SearchPage />} />
      <Route path="/equalizer" element={<EqualizerPage />} />
      <Route path="/settings" element={<SettingsPage />} />
      <Route path="*" element={<Splash />} />
    </Routes>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AudioPlayerProvider>
      <BrowserRouter>
        <MobileLayout>
          <AppRoutes />
        </MobileLayout>
      </BrowserRouter>
    </AudioPlayerProvider>
  </QueryClientProvider>
);

export default App;