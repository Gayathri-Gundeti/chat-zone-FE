import React, { useEffect, useState } from "react";
import { MdOutlinePersonAddAlt } from "react-icons/md";
import { Offcanvas } from "react-bootstrap";
import toast, { Toaster } from "react-hot-toast";

import { axiosInstance } from "../../axiosInstance";

export function Sidebar({
  selectedUser,
  setSelectedUser,
  FetchMessageHistory,
  setShowMobileSidebar,
  showMobileSidebar,
  refreshSidebar,
  setMessageHistory,
}) {
  const [previousChatUsers, setPreviousChatUsers] = useState([]);
  const [previousChatSearch, setPreviousChatSearch] = useState("");

  const [allUsersList, setAllUsersList] = useState([]);
  const [allUsersSearch, setAllUsersSearch] = useState("");

  const [showNewChat, setShowNewChat] = useState(false);
  const [loading, setLoading] = useState(false);

  const [activeTab, setActiveTab] = useState("private");

  // Previous chat users
  async function FetchPreviousChatUsers() {
    try {
      setLoading(true);

      const config = {
        params: {
          type: activeTab === "private" ? "private" : "group",
        },
      };

      const response = await axiosInstance.get(
        "/chat/existing-users-list",
        config,
      );

      if (response.data.status === "success" || response.status === 200) {
        setPreviousChatUsers(response.data.data);
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to fetch existing chat users",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    FetchPreviousChatUsers();
  }, [refreshSidebar, activeTab]);

  // All users for new chat
  async function FetchAllUsersList() {
    try {
      setLoading(true);

      const response = await axiosInstance.get("/user/all");

      if (response.data.status === "success" || response.status === 200) {
        setAllUsersList(response.data.data);
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to fetch users list",
      );
    } finally {
      setLoading(false);
    }
  }

  const filteredPreviousChatList = previousChatUsers.filter((user) =>
    (user.name || "").toLowerCase().includes(previousChatSearch.toLowerCase()),
  );

  const filteredAllUsersList = allUsersList.filter((user) =>
    (user.name || "").toLowerCase().includes(allUsersSearch.toLowerCase()),
  );

  const handleNewChat = () => {
    setShowNewChat(true);
    FetchAllUsersList();
  };

  const handleSelectUser = (user) => {
    // Clear previous chat messages
    setMessageHistory([]);

    setSelectedUser(user);
    if (user.conversation_id) {
      FetchMessageHistory(user.conversation_id);
    }
    setShowMobileSidebar(false);
    setShowNewChat(false);
  };

  return (
    <>
      <div
        className={`sidebar ${
          selectedUser && !showMobileSidebar ? "mobile-hide-sidebar" : ""
        } ${showMobileSidebar ? "mobile-show-sidebar" : ""}`}
      >
        <h2 className="logo">ChatZone</h2>

        <input
          type="text"
          placeholder="Search"
          className="search-input"
          value={previousChatSearch}
          onChange={(e) => setPreviousChatSearch(e.target.value)}
        />

        <div className="type-tabs">
          <span
            className={activeTab === "private" ? "active" : ""}
            onClick={() => setActiveTab("private")}
          >
            Private
          </span>

          <span
            className={activeTab === "group" ? "active" : ""}
            onClick={() => setActiveTab("group")}
          >
            Group
          </span>
        </div>

        {activeTab === "private" && (
          <>
            {loading ? (
              <div className="text-center p-3">Loading...</div>
            ) : (
              <div className="user-list">
                {filteredPreviousChatList.length > 0 ? (
                  filteredPreviousChatList.map((user) => (
                    <div
                      key={user.id}
                      className={`user ${
                        selectedUser?.user_id === user.user_id
                          ? "active-user"
                          : ""
                      }`}
                      onClick={() => handleSelectUser(user)}
                    >
                      <div className="avatar">
                        {user.name?.charAt(0).toUpperCase()}
                      </div>

                      <div className="user-info">
                        <div className="user-name">{user.name}</div>

                        <div className="last-message">
                          {user.last_message || "No messages yet"}
                        </div>
                      </div>

                      {user.unread_count > 0 && (
                        <div className="unread-count">{user.unread_count}</div>
                      )}
                    </div>
                  ))
                ) : (
                  <div>Data Not Available</div>
                )}
              </div>
            )}

            <div className="add-icon" onClick={handleNewChat}>
              <MdOutlinePersonAddAlt />
            </div>
          </>
        )}
        {activeTab === "group" && (
          <>
            {loading ? (
              <div className="text-center p-3">Loading...</div>
            ) : (
              <div className="user-list">
                {filteredPreviousChatList.length > 0 ? (
                  filteredPreviousChatList.map((user) => (
                    <div
                      key={user.conversation_id}
                      className={`user ${
                        selectedUser?.conversation_id === user.conversation_id
                          ? "active-user"
                          : ""
                      }`}
                      onClick={() => handleSelectUser(user)}
                    >
                      <div className="avatar">
                        {user.group_name?.charAt(0).toUpperCase()}
                      </div>

                      <div className="user-info">
                        <div className="user-name">{user.group_name}</div>

                        <div className="last-message">
                          {user.last_message || "No messages yet"}
                        </div>
                      </div>

                      {user.unread_count > 0 && (
                        <div className="unread-count">{user.unread_count}</div>
                      )}
                    </div>
                  ))
                ) : (
                  <div>Data Not Available</div>
                )}
              </div>
            )}
          </>
        )}
      </div>

      {/* New Chat Offcanvas */}
      <Offcanvas
        show={showNewChat}
        onHide={() => setShowNewChat(false)}
        className="addOffCanvas"
      >
        <Offcanvas.Body>
          <div className="sidebar">
            <div className="d-flex justify-content-between mb-4 newChat">
              <span>New Chat</span>

              <button onClick={() => setShowNewChat(false)}>Close</button>
            </div>

            <input
              type="text"
              placeholder="Search"
              className="search-input"
              value={allUsersSearch}
              onChange={(e) => setAllUsersSearch(e.target.value)}
            />

            <div className="user-list">
              {filteredAllUsersList.length > 0
                ? filteredAllUsersList.map((user) => (
                    <div
                      key={user.user_id}
                      className="user"
                      onClick={() => handleSelectUser(user)}
                    >
                      <div className="avatar">
                        {user.name?.charAt(0).toUpperCase()}
                      </div>

                      <span>{user.name}</span>
                    </div>
                  ))
                : "Loading..."}
            </div>
          </div>
        </Offcanvas.Body>
      </Offcanvas>
    </>
  );
}
