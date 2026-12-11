import React, { useEffect, useState } from "react";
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
import { Sidebar } from "../../Components/Sidebar/Sidebar";
import { Navbar } from "../../Components/Navbar/Navbar";

let validationSchema = yup.object({
  name: yup.string().required("Full name is required"),
  email: yup.string().email("Invalid Email").required("Email is required"),
  bio: yup.string().max(500, "Bio must not exceed 500 characters"),
});

export function Chat() {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const [showMobileSidebar, setShowMobileSidebar] = useState(false);

  const [selectedUser, setSelectedUser] = useState(null);
  const [messageHistory, setMessageHistory] = useState([]);
  const [refreshSidebar, setRefreshSidebar] = useState(0);

  async function FetchMessageHistory(userId) {
    try {
      setLoading(true);
      const response = await axiosInstance.get(
        `/chat/get-messages-history/${userId}`,
      );
      if (response.data.status === "success" || response.status === 200) {
        setMessageHistory(response.data?.data || []);
        // FetchPreviousChatUsers();
        // Sidebar to refresh instead of FetchPreviousChatusers();
        setRefreshSidebar((prev) => prev + 1);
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
  console.log("selected user", selectedUser);
  const loggedInUserId = localStorage.getItem("user_id");
  async function sendMessage(conversationId, type, receiverId) {
    try {
      const payload = {
        conversation_id: conversationId || null,
        type: type || "private", // handle new chat as private
        receiver_id: receiverId || null, // required only for new private chat,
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
        const newMessage = response.data.data.new_message;

        setMessageHistory((prev) => [...prev, newMessage]);
        setSendMessageText("");
        // FetchPreviousChatUsers();
        setRefreshSidebar((prev) => prev + 1);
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
      // if (data.conversation_id === selectedUser?.conversation_id) {
      //   // setMessageHistory((prev) => [...prev, data]);
      //   await FetchMessageHistory(selectedUser?.conversation_id); //calling this to get messages instead of taking form socket data. the moment we call this api backend set is_read:true
      // }

      // await FetchPreviousChatUsers();
      // await setRefreshSidebar((prev) => prev + 1);

      // New conversation
      if (!selectedUser?.conversation_id) {
        setSelectedUser((prev) => ({
          ...prev,
          conversation_id: data.conversation_id,
        }));

        await FetchMessageHistory(data.conversation_id);
      }

      // Existing conversation
      else if (data.conversation_id === selectedUser.conversation_id) {
        await FetchMessageHistory(selectedUser.conversation_id);
      }
      setRefreshSidebar((prev) => prev + 1);
    });
    socket.on("messages_read", (data) => {
      console.log("messages_read Socket Data:", data);

      if (data.conversation_id === selectedUser?.conversation_id) {
        setMessageHistory((prev) =>
          prev.map((message) => ({
            ...message,
            is_read: true, // temportarily updating UI for blue ticks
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
  const login_user_id = localStorage.getItem("user_id");
  return (
    <>
      <Toaster />
      <div className="chat-container">
        {/* Sidebar */}
        <Sidebar
          selectedUser={selectedUser}
          setSelectedUser={setSelectedUser}
          FetchMessageHistory={FetchMessageHistory}
          setShowMobileSidebar={setShowMobileSidebar}
          showMobileSidebar={showMobileSidebar}
          refreshSidebar={refreshSidebar}
          setMessageHistory={setMessageHistory}
        />

        <div
          className={`chat-section ${selectedUser ? "mobile-show-chat" : ""}`}
        >
          {/* Navbar  */}
          <Navbar
            selectedUser={selectedUser}
            setShowMobileSidebar={setShowMobileSidebar}
            validationSchema={validationSchema}
            setRefreshSidebar={setRefreshSidebar}
            setSelectedUser={setSelectedUser}
          />
          {/* Chat Section */}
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
                          // className={`message ${selectedUser.user_id === mes.sender_id ? "received" : "sent"}`}
                          className={`message ${
                            String(login_user_id) === String(mes.sender_id)
                              ? "sent"
                              : "received"
                          }`}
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
                            {/* {selectedUser.user_id !== mes.sender_id && (
                              <span
                                className={`message-tick ${
                                  mes.is_read ? "read" : "unread"
                                }`}
                              >
                                ✓✓
                              </span>
                            )} */}
                            {login_user_id === mes.sender_id && (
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
                      sendMessage(
                        selectedUser.conversation_id,
                        selectedUser.type,
                        selectedUser.id,
                      );
                    }
                  }}
                />
                <button
                  className="send-btn"
                  onClick={() =>
                    sendMessage(
                      selectedUser.conversation_id,
                      selectedUser.type,
                      selectedUser.id,
                    )
                  }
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
    </>
  );
}
