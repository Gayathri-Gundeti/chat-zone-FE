import React, { useEffect, useState } from "react";
import "./Chat.css";
import Offcanvas from "react-bootstrap/Offcanvas";
import { MdOutlinePersonAddAlt } from "react-icons/md";
import { data, Link, useNavigate } from "react-router-dom";
import toast, { Toaster } from "react-hot-toast";
import { axiosInstance } from "../../axiosInstance";
import { useFormik } from "formik";
import * as yup from "yup";
import { io } from "socket.io-client";
import { useRef } from "react";
import { RxHamburgerMenu } from "react-icons/rx";

let validationSchema = yup.object({
  name: yup.string().required("Full name is required"),
  email: yup.string().email("Invalid Email").required("Email is required"),
  bio: yup.string().max(500, "Bio must not exceed 500 characters"),
});

export function Chat() {
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const [showMobileSidebar, setShowMobileSidebar] = useState(false);

  const handleClose = () => setShow(false);
  const handleShow = () => {
    setShow(true);
    FetchAllUsersList();
  };

  // const [profileData, setProfileData] = useState([]);
  async function FetchProfileData() {
    try {
      setLoading(true);
      const response = await axiosInstance.get("/user/profile");
      if (response.data.status === "success" || response.status === 200) {
        const data = response.data.data;
        formik.setValues({
          name: data.name || "",
          email: data.email || "",
          bio: data.bio || "",
        });
      }
    } catch (error) {
      toast.error(
        error.response.data.message || "Failed to fetch profile data",
      );
      console.log(
        error.response.data.message || "Failed to fetch profile data",
      );
    } finally {
      setLoading(false);
    }
  }
  // profile off canvas
  const [profileshow, setProfileShow] = useState(false);

  const handleProfileClose = () => setProfileShow(false);
  const handleProfileShow = () => {
    setProfileShow(true);
    FetchProfileData();
  };

  const formik = useFormik({
    initialValues: {
      name: "",
      email: "",
      bio: "",
    },
    validationSchema,
    onSubmit: async (values) => {
      try {
        setLoading(true);
        const response = await axiosInstance.put("/user/profile", values);
        if (response.data.status === "success" || response.status === 200) {
          toast.success(
            response.data.message || "Profile updated successfully",
          );
          FetchProfileData();
        }
      } catch (error) {
        toast.error(error.response.data.message || "Failed to update profile");
        console.log(error.response.data.message || "Failed to update profile");
      } finally {
        setLoading(false);
      }
    },
  });

  const [allUsersList, setAllUsersList] = useState([]);
  const [allUsersSearch, setAllUsersSearch] = useState("");
  async function FetchAllUsersList() {
    try {
      setLoading(true);
      const response = await axiosInstance.get("/user/all");
      if (response.data.status === "success" || response.status === 200) {
        setAllUsersList(response.data.data);
      }
    } catch (error) {
      toast.error(error.response.data.message || "Failed to fetch users list");
      console.log(error.response.data.message || "Failed to fetch users list");
    } finally {
      setLoading(false);
    }
  }
  const filteredAllUsersList = allUsersList.filter((user) => {
    const search = allUsersSearch.toLowerCase();
    return (user.name || "").toLowerCase().includes(search);
  });

  const [previousChatUsers, setPreviousChatUsers] = useState([]);
  const [previousChatSearch, setPreviousChatSearch] = useState("");

  async function FetchPreviousChatUsers() {
    try {
      setLoading(true);
      const response = await axiosInstance.get("/chat/existing-users-list");
      if (response.data.status === "success" || response.status === 200) {
        setPreviousChatUsers(response.data.data);
        const users = response.data.data;
        return users; // return the list for conversation_create event
      }
    } catch (error) {
      toast.error(
        error.response.data.message || "Failed to fetch existing chat users",
      );
      console.log(
        error.response.data.message || "Failed to fetch existing chat users",
      );
    } finally {
      setLoading(false);
    }
  }
  const filteredPreviousChatList = previousChatUsers.filter((user) => {
    const search = previousChatSearch.toLowerCase();
    return (user.name || "").toLowerCase().includes(search);
  });
  useEffect(() => {
    FetchPreviousChatUsers();
  }, []);

  function handleLogout() {
    localStorage.clear();
    navigate("/");
  }

  const [selectedUser, setSelectedUser] = useState(null);
  const [messageHistory, setMessageHistory] = useState([]);
  async function FetchMessageHistory(userId) {
    try {
      setLoading(true);
      const response = await axiosInstance.get(
        `/chat/get-messages-history/${userId}`,
      );
      if (response.data.status === "success" || response.status === 200) {
        setMessageHistory(response.data.data);
        FetchPreviousChatUsers();
      }
    } catch (error) {
      toast.error(
        error.response.data.message || "Failed to fetch message history",
      );
      console.log(
        error.response.data.message || "Failed to fetch message history",
      );
    } finally {
      setLoading(false);
    }
  }
  const [sendMessageText, setSendMessageText] = useState("");
  const loggedInUserId = localStorage.getItem("user_id");
  async function sendMessage(receiverId) {
    try {
      const payload = {
        // conversation_id: conversationId,
        receiver_id: receiverId,
        message: sendMessageText,
      };
      const response = await axiosInstance.post("/chat/send-message", payload);

      if (response.data.status === "success" || response.status === 200) {
        console.log(response.data.message || "message sent successfully");
        // setMessageHistory((prev) => [
        //   ...prev,
        //   {
        //     sender_id: Number(loggedInUserId), // current logged-in user id
        //     message: sendMessageText,
        //   },
        // ]);
        // FetchMessageHistory(receiverId);
        const newMessage = response.data.data;

        setMessageHistory((prev) => [...prev, newMessage]);
        setSendMessageText("");
        FetchPreviousChatUsers();
      }
    } catch (error) {
      toast.error(error.response.data.message || "Failed to send message");
      console.log(error.response.data.message || "Failed to send message");
    }
  }

  // async function StartNewConversation(id) {
  //   try {
  //     const payload = {
  //       user_id: id,
  //     };
  //     const response = await axiosInstance.post(
  //       "/chat/start-conversation",
  //       payload,
  //     );
  //     if (response.data.status === "success" || response.status === 200) {
  //       console.log(response.data.message || "New conversation started");
  //       const users = await FetchPreviousChatUsers(); // help to update loggined user UI

  //       const user = users.find(
  //         (u) => u.conversation_id === response.data.conversation_id,
  //       );

  //       if (user) {
  //         setSelectedUser(user);
  //       }
  //       handleClose();
  //     }
  //   } catch (error) {
  //     toast.error(
  //       error.response.data.message || "Failed to start conversation",
  //     );
  //     console.log(
  //       error.response.data.message || "Failed to start conversation",
  //     );
  //   }
  // }
  const token = localStorage.getItem("token");

  useEffect(() => {
    const socket = io(process.env.REACT_APP_API_BASE_URL, {
      // path: "/chat-socket",
      query: {
        token,
      },
    });
    // Listen for connection
    socket.on("connect", () => {
      console.log("Connected! Socket ID:", socket.id);
    });

    // Send an event
    // socket.emit("message", { data: "Hello Server!" });

    // this event called for receiver user (to update UI)
    // socket.on("conversation_created", async (data) => {
    //   console.log("conversation_created_event", data);
    //   FetchPreviousChatUsers();
    // });
    socket.on("new_message", async (data) => {
      console.log("Socket Data:", data);
      console.log("Selected User:", selectedUser);
      if (data.conversation_id === selectedUser?.conversation_id) {
        // setMessageHistory((prev) => [...prev, data]);
        await FetchMessageHistory(selectedUser?.user_id); //calling this to get messages instead of taking form socket data. the moment we call this api backend set is_read:true
      }

      await FetchPreviousChatUsers();
    });
    socket.on("messages_read", (data) => {
      console.log("messages_read Socket Data:", data);

      if (data.conversation_id === selectedUser?.conversation_id) {
        setMessageHistory((prev) =>
          prev.map((message) => ({
            ...message,
            is_read: true, // temportarily updating UI
          })),
        );
      }
    });

    // Handle disconnects
    socket.on("disconnect", () => {
      console.log("Disconnected from server");
    });
    return () => {
      socket.disconnect();
    };
  }, [token, selectedUser]);

  const getDateLabel = (createdAt) => {
    const messageDate = new Date(createdAt);
    const today = new Date();

    const yesterday = new Date();
    yesterday.setDate(today.getDate() - 1);

    if (messageDate.toDateString() === today.toDateString()) {
      return "Today";
    }

    if (messageDate.toDateString() === yesterday.toDateString()) {
      return "Yesterday";
    }

    return messageDate.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  // scroll right side page to bottom
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messageHistory]);
  return (
    <>
      <Toaster />
      <div className="chat-container">
        {/* Sidebar */}
        <div
          className={`sidebar ${
            selectedUser && !showMobileSidebar ? "mobile-hide-sidebar" : ""
          } ${showMobileSidebar ? "mobile-show-sidebar" : ""}`}
        >
          {" "}
          <h2 className="logo">ChatZone</h2>
          <input
            type="text"
            placeholder="Search"
            className="search-input"
            value={previousChatSearch}
            onChange={(e) => setPreviousChatSearch(e.target.value)}
          />
          <div className="user-list">
            {filteredPreviousChatList.map((user) => (
              <div
                key={user.id}
                className={`user ${selectedUser?.user_id === user.user_id ? "active-user" : ""}`}
                onClick={() => {
                  setSelectedUser(user);
                  FetchMessageHistory(user.user_id);
                  setShowMobileSidebar(false);
                }}
              >
                {/* Avatar */}
                <div className="avatar">
                  {user.name?.charAt(0).toUpperCase()}
                </div>

                {/* User info */}
                <div className="user-info">
                  <div className="user-name">{user.name}</div>

                  {/* Last message */}
                  <div className="last-message">
                    {user.last_message || "No messages yet"}
                  </div>
                </div>

                {/* Unread count */}
                {user.unread_count > 0 && (
                  <div className="unread-count">{user.unread_count}</div>
                )}
              </div>
            ))}
          </div>
          {/* <div className="user-list">
            {filteredPreviousChatList.map((user) => (
              <div
                key={user.id}
                className={`user ${selectedUser?.user_id === user.user_id ? "active-user" : ""}`}
                onClick={() => {
                  setSelectedUser(user);
                  FetchMessageHistory(user.user_id);
                }}
              >
                <div className="avatar">
                  {user.name.charAt(0).toUpperCase()}
                </div>

                <span>{user.name}</span>
                
              </div>
            ))}
          </div> */}
          <div className="add-icon" onClick={handleShow}>
            <MdOutlinePersonAddAlt />
          </div>
        </div>

        {/* Chat Section */}
        <div
          className={`chat-section ${selectedUser ? "mobile-show-chat" : ""}`}
        >
          <div className="chat-header">
            <div className="d-flex align-items-baseline gap-2">
              <span
                className="fs-4 mobile_hamburger"
                onClick={() => setShowMobileSidebar(true)}
              >
                <RxHamburgerMenu />
              </span>
              <h3>{selectedUser ? selectedUser.name : ""}</h3>
            </div>

            <div className="d-flex gap-2">
              <button onClick={handleLogout}>Logout</button>
              <button onClick={handleProfileShow}>My Profile</button>
            </div>
          </div>
          {selectedUser ? (
            <>
              <div className="messages">
                <div className="messages">
                  {messageHistory.map((mes, index) => {
                    const currentDate = getDateLabel(mes.created_at);

                    const previousDate =
                      index > 0
                        ? getDateLabel(messageHistory[index - 1].created_at)
                        : null;

                    const showDate = currentDate !== previousDate;

                    return (
                      <React.Fragment key={mes.id}>
                        {showDate && (
                          <div className="chat-date">{currentDate}</div>
                        )}

                        <div
                          className={`message ${selectedUser.user_id === mes.sender_id ? "received" : "sent"}`}
                        >
                          <div className="message-text">{mes.message}</div>

                          <div className="message-time">
                            {new Date(mes.created_at).toLocaleTimeString(
                              "en-IN",
                              {
                                hour: "2-digit",
                                minute: "2-digit",
                                hour12: true,
                              },
                            )}
                            {/* Only my sent messages */}
                            {selectedUser.user_id !== mes.sender_id && (
                              <span
                                className={`message-tick ${
                                  mes.is_read ? "read" : "unread"
                                }`}
                              >
                                ✓✓
                              </span>
                            )}
                          </div>
                        </div>
                        <div ref={messagesEndRef} />
                      </React.Fragment>
                    );
                  })}
                </div>
                {/* {messageHistory.map((mes) => (
                  <div
                    className={`message ${selectedUser.user_id === mes.sender_id ? "received" : "sent"}`}
                  >
                    <div className="message-text">{mes.message}</div>

                    <div className="message-time">
                      {new Date(mes.created_at).toLocaleTimeString("en-IN", {
                        hour: "2-digit",
                        minute: "2-digit",
                        hour12: true,
                      })}
                    </div>
                  </div>
                ))} */}
              </div>

              <div className="message-input-container">
                <input
                  type="text"
                  placeholder="Type Message..."
                  className="message-input"
                  value={sendMessageText}
                  onChange={(e) => setSendMessageText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      sendMessage(selectedUser.user_id);
                    }
                  }}
                />
                <button
                  className="send-btn"
                  onClick={() => sendMessage(selectedUser.user_id)}
                >
                  Send
                </button>
              </div>
            </>
          ) : (
            <div className="d-flex justify-content-center align-items-center h-100">
              <h4>Select a user to start chatting</h4>
            </div>
          )}
        </div>
      </div>
      {/* add user  */}
      <div>
        <Offcanvas show={show} onHide={handleClose} className="addOffCanvas">
          {/* <Offcanvas.Header closeButton>
            <Offcanvas.Title>Offcanvas</Offcanvas.Title>
          </Offcanvas.Header> */}
          <Offcanvas.Body>
            <div className="sidebar">
              <div className="d-flex justify-content-between mb-4 newChat">
                <span>New Chat</span>
                <button onClick={handleClose}>Close</button>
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
                        className="user"
                        onClick={() => {
                          // StartNewConversation(user.id);
                          handleClose();
                          setSelectedUser(user);
                          FetchMessageHistory(user.user_id);
                        }}
                      >
                        <div className="avatar">
                          {user.name.charAt(0).toUpperCase()}
                        </div>

                        <span>{user.name}</span>
                      </div>
                    ))
                  : "Loading..."}
              </div>
            </div>
          </Offcanvas.Body>
        </Offcanvas>
      </div>
      {/* my profile  */}
      <div>
        <Offcanvas
          show={profileshow}
          onHide={handleProfileClose}
          placement="end"
          className="profileOffCanvas"
        >
          <Offcanvas.Header closeButton>
            {/* <Offcanvas.Title className="profile-title">My Profile</Offcanvas.Title> */}
          </Offcanvas.Header>

          <Offcanvas.Body>
            {loading ? (
              "Loading..."
            ) : (
              <form onSubmit={formik.handleSubmit}>
                <div className="profile-avatar">
                  <div className="avatar-circle">
                    {formik.values.name.charAt(0)}
                  </div>
                </div>

                <div className="profile-input">
                  <label>
                    Full Name <span className="text-danger">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="Enter Name"
                    name="name"
                    value={formik.values.name}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                  />
                  {formik.errors.name && formik.touched.name && (
                    <div className="error-text">{formik.errors.name}</div>
                  )}
                </div>

                <div className="profile-input">
                  <label>
                    Email <span className="text-danger">*</span>
                  </label>
                  <input
                    type="email"
                    placeholder="Enter Email"
                    name="email"
                    value={formik.values.email}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                  />
                  {formik.errors.email && formik.touched.email && (
                    <div className="error-text">{formik.errors.email}</div>
                  )}
                </div>

                <div className="profile-input">
                  <label>Bio</label>
                  <textarea
                    rows="3"
                    placeholder="Write something about yourself..."
                    name="bio"
                    value={formik.values.bio}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                  />
                  <div className="bio-count">
                    {formik.values.bio.length}/500
                  </div>
                  {formik.errors.bio && formik.touched.bio && (
                    <div className="error-text">{formik.errors.bio}</div>
                  )}
                </div>

                <button className="save-btn" type="submit">
                  Save Changes
                </button>
              </form>
            )}
          </Offcanvas.Body>
        </Offcanvas>
      </div>
    </>
  );
}
