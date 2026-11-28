import HomeView from "@/components/catalog/HomeView";
import Footer from "@/components/Footer";

// The homepage, laid out like the App Store "Today" tab (see components/catalog/HomeView.tsx).
// The footer sits under it; its bottom padding lets it scroll clear of the floating tab bar.
export default function Home() {
  return (
    <>
      <HomeView />
      <div className="pb-[calc(env(safe-area-inset-bottom)+96px)] md:pb-0">
        <Footer />
      </div>
    </>
  );
}
