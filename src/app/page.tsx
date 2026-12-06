"use client";

import dynamic from "next/dynamic";

import { Navbar } from "@/components/Navbar";
import { PhotoAlbumsSection } from "@/components/home/PhotoAlbumsSection";
import { HeroSection } from "@/components/HeroSection";
const AboutHistorySection = dynamic(() =>
  import("@/components/AboutHistorySection").then(
    (mod) => mod.AboutHistorySection,
  ),
);
const FeedSection = dynamic(() =>
  import("@/components/FeedSection").then((mod) => mod.FeedSection),
);
const DirectorySection = dynamic(() =>
  import("@/components/DirectorySection").then((mod) => mod.DirectorySection),
);
const ModerationPanel = dynamic(() =>
  import("@/components/ModerationPanel").then((mod) => mod.ModerationPanel),
);
const AuthModal = dynamic(() =>
  import("@/components/AuthModal").then((mod) => mod.AuthModal),
);
const EventDetailModal = dynamic(() =>
  import("@/components/EventDetailModal").then((mod) => mod.EventDetailModal),
);
const UserProfileModal = dynamic(() =>
  import("@/components/UserProfileModal").then((mod) => mod.UserProfileModal),
);
import { Footer } from "@/components/Footer";
import { GuestMessageSection } from "@/components/GuestMessageSection";
import { EventListSection } from "@/components/home/EventListSection";
const AllEventsSection = dynamic(() =>
  import("@/components/home/AllEventsSection").then(
    (mod) => mod.AllEventsSection,
  ),
);
import { AlumniClosingSection } from "@/components/home/AlumniCommunitySection";
import { useHomePage } from "@/hooks/useHomePage";

export default function Home() {
  const {
    loadMoreListings,
    hasMoreListings,
    loadingListings,
    activeTab,
    authModalOpen,
    profileModalOpen,
    profileUser,
    authMode,
    currentUser,
    dbEvents,
    dbCampaigns,
    detailModalOpen,
    selectedDetailItem,
    selectedDetailType,
    detailInitialEditMode,
    setProfileUser,
    setProfileModalOpen,
    setAuthModalOpen,
    setAuthMode,
    setCurrentUser,
    handleOpenDetail,
    handleOpenEdit,
    handleCloseDetail,
    handleDeleteEvent,
    handleDeleteCampaign,
    handleUpdateEvent,
    handleUpdateCampaign,
    handleTabChange,
    handleOpenAuth,
    handleOpenOwnProfile,
    handleAuthSuccess,
    handleLogout,
  } = useHomePage();

  return (
    <div
      className={`site-shell min-h-screen flex flex-col ${activeTab === "home" ? "home-redesign" : ""}`}
    >
      <Navbar
        activeTab={activeTab}
        setActiveTab={handleTabChange}
        onOpenAuth={handleOpenAuth}
        currentUser={currentUser}
        onLogout={handleLogout}
        onOpenProfile={handleOpenOwnProfile}
      />

      <main
        id="main-content"
        className={`flex-1 ${activeTab === "home" || activeTab === "about" ? "editorial-main" : "application-main"}`}
      >
        {activeTab === "home" && (
          <>
            <HeroSection
              onExplore={(tab) => handleTabChange(tab)}
              onOpenRegister={() => handleOpenAuth("register")}
            />

            <PhotoAlbumsSection onShare={() => handleTabChange("feed")} />

            <EventListSection
              title="Good reasons to come together."
              subtitle="Reunions, conversations, and initiatives that keep us connected."
              events={dbEvents}
              campaigns={dbCampaigns}
              currentUser={currentUser}
              onOpenDetail={handleOpenDetail}
              onDeleteEvent={handleDeleteEvent}
              onDeleteCampaign={handleDeleteCampaign}
              onViewAll={() => handleTabChange("events")}
            />

            <div className="home-community-bottom">
              <AlumniClosingSection
                onExplore={handleTabChange}
                onJoin={() => handleOpenAuth("register")}
              />

              <div id="contact" className="contact-section">
                <GuestMessageSection />
              </div>
            </div>
          </>
        )}

        {activeTab === "about" && (
          <AboutHistorySection
            onExploreDirectory={() => handleTabChange("directory")}
            onJoin={() =>
              currentUser
                ? handleTabChange("directory")
                : handleOpenAuth("register")
            }
          />
        )}

        {activeTab === "feed" && (
          <FeedSection
            currentUser={currentUser}
            onRequireLogin={() => handleOpenAuth("login")}
            onOpenAuthorProfile={(author) => {
              setProfileUser(author);
              setProfileModalOpen(true);
            }}
          />
        )}

        {activeTab === "directory" && (
          <DirectorySection
            currentUser={currentUser}
            onRequireLogin={() => handleOpenAuth("login")}
          />
        )}

        {activeTab === "moderation" &&
          (currentUser &&
          ["ADMIN", "SUPER_ADMIN"].includes(currentUser.role || "") ? (
            <ModerationPanel currentUser={currentUser} />
          ) : (
            <section className="max-w-4xl mx-auto px-4 py-16 text-center">
              <div className="bg-slate-900/80 border border-slate-800 rounded-3xl p-10">
                <h3 className="text-xl font-bold text-rose-400 mb-2">
                  Access Restricted
                </h3>
                <p className="text-xs text-slate-400">
                  The Moderation Panel is restricted to registered Admins of
                  Pirojpur Govt. High School Alumni Association.
                </p>
              </div>
            </section>
          ))}

        {activeTab === "events" && (
          <>
            <AllEventsSection
              currentUser={currentUser}
              dbEvents={dbEvents}
              dbCampaigns={dbCampaigns}
              onOpenDetail={handleOpenDetail}
              onEditItem={handleOpenEdit}
              onDeleteEvent={handleDeleteEvent}
              onDeleteCampaign={handleDeleteCampaign}
              onOpenModeration={() => handleTabChange("moderation")}
            />
            {hasMoreListings && (
              <div className="text-center pb-10">
                <button
                  disabled={loadingListings}
                  onClick={loadMoreListings}
                  className="px-6 py-3 rounded-xl bg-emerald-700 text-white"
                >
                  {loadingListings
                    ? "Loading…"
                    : "Load more events and campaigns"}
                </button>
              </div>
            )}
          </>
        )}
      </main>

      {profileModalOpen && (
        <UserProfileModal
          isOpen={profileModalOpen}
          onClose={() => {
            setProfileModalOpen(false);
            setProfileUser(null);
          }}
          currentUser={profileUser || currentUser}
          readOnly={Boolean(profileUser)}
          onUpdateUser={(updated) => {
            setCurrentUser(updated);
          }}
        />
      )}

      {detailModalOpen && (
        <EventDetailModal
          isOpen={detailModalOpen}
          onClose={handleCloseDetail}
          item={selectedDetailItem}
          type={selectedDetailType}
          currentUser={currentUser}
          initialEditMode={detailInitialEditMode}
          onUpdate={
            selectedDetailType === "event"
              ? handleUpdateEvent
              : handleUpdateCampaign
          }
          onDelete={
            selectedDetailType === "event"
              ? handleDeleteEvent
              : handleDeleteCampaign
          }
        />
      )}

      {authModalOpen && (
        <AuthModal
          isOpen={authModalOpen}
          mode={authMode}
          onClose={() => setAuthModalOpen(false)}
          onSuccess={handleAuthSuccess}
          onSwitchMode={(mode) => setAuthMode(mode)}
        />
      )}

      <Footer
        onExplore={(tab) => {
          handleTabChange(tab);
          window.scrollTo({ top: 0, behavior: "instant" });
        }}
        onJoin={() => handleOpenAuth("register")}
      />
    </div>
  );
}
