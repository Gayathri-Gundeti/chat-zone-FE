import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useFormik } from "formik";
import { RxHamburgerMenu } from "react-icons/rx";
import { Offcanvas } from "react-bootstrap";
import toast, { Toaster } from "react-hot-toast";
import Button from "react-bootstrap/Button";
import Modal from "react-bootstrap/Modal";
import { axiosInstance } from "../../axiosInstance";
import { FaRegUser, FaUserGroup } from "react-icons/fa6";
import { FiLogOut } from "react-icons/fi";
import Select from "react-select";

const options = [
  { value: "chocolate", label: "Chocolate" },
  { value: "strawberry", label: "Strawberry" },
  { value: "vanilla", label: "Vanilla" },
];

export function Navbar({
  selectedUser,
  setShowMobileSidebar,
  validationSchema,
  setRefreshSidebar,
  setSelectedUser
}) {
  const navigate = useNavigate();

  const [profileshow, setProfileShow] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleProfileClose = () => {
    setProfileShow(false);
  };

  const handleProfileShow = () => {
    setProfileShow(true);
    FetchProfileData();
  };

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
        error.response?.data?.message || "Failed to fetch profile data",
      );
    } finally {
      setLoading(false);
    }
  }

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
        toast.error(
          error.response?.data?.message || "Failed to update profile",
        );
      } finally {
        setLoading(false);
      }
    },
  });

  function handleLogout() {
    localStorage.clear();
    navigate("/");
  }

  const [groupshow, setGroupShow] = useState(false);

  const handleGroupClose = () => {
    setGroupShow(false);
    setGroupError("");
    setGroupName("");
    setMembers([]);
  };
  const handleGroupShow = () => {
    setGroupShow(true);
  };

  const [allUsersList, setAllUsersList] = useState([]);
  async function FetchAllUsersList() {
    try {
      setLoading(true);

      const response = await axiosInstance.get("/user/all");

      if (response.data.status === "success" || response.status === 200) {
        const users = response.data.data;

        const options = users.map((user) => ({
          value: user.id,
          label: user.name,
        }));

        setAllUsersList(options);
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Failed to fetch users list",
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    FetchAllUsersList();
  }, []);

  // create group

  const [groupName, setGroupName] = useState("");
  const [members, setMembers] = useState([]);
  const [groupError, setGroupError] = useState({
    groupname: "",
    members: "",
  });
  async function CreateGroup() {
    try {
      setLoading(true);
      let errors = {
        groupname: "",
        members: "",
      };

      if (!groupName.trim()) {
        errors.groupname = "Group name is required";
      }

      if (!members || members.length === 0) {
        errors.members = "At least one member is required";
      }

      setGroupError(errors);

      // Stop API call if validation fails
      if (errors.groupname || errors.members) {
        return;
      }
      const payload = {
        group_name: groupName,
        members: members.map((member) => member.value),
      };
      const response = await axiosInstance.post("/chat/create-group", payload);
      if (response.data.status === "success" || response.status === 200) {
        toast.success(response.data.message || "Group created successfully");
        handleGroupClose();
      }
    } catch (error) {
      console.log(error.response.data.message || "Failed to create group");
      toast.error(error.response.data.message || "Failed to create group");
    } finally {
      setLoading(false);
    }
  }

  const [groupInfoshow, setGroupInfoShow] = useState(false);

  const handleInfoClose = () => {
    setGroupInfoShow(false);
  };
  const handleInfoShow = (conversationId) => {
    setGroupInfoShow(true);
    FetchGroupInfo(conversationId);
  };

  const [groupInfo, setGroupInfo] = useState({});
  const [existingMembers, setExistingMembers] = useState([]);
  // using this api for group info and prefilling of add member modal
  async function FetchGroupInfo(conversationId) {
    try {
      setLoading(true);
      const response = await axiosInstance.get(
        `/chat/group-info/${conversationId}`,
      );
      if (response.data.status === "success" || response.status === 200) {
        setGroupInfo(response.data.data);
        const groupMembers = response.data.data.members;

        const selectedMembers = groupMembers.map((member) => ({
          value: member.user_id,
          label: member.name,
        }));
        setExistingMembers(selectedMembers);
      }
    } catch (error) {
      toast.error(error.response.data?.message || "Failed to fetch group info");
      console.log(error.response.data?.message || "Failed to fetch group info");
    } finally {
      setLoading(false);
    }
  }

  // add member to group
  const [addMemberShow, setAddMemberShow] = useState(false);
  const [addMembersList, setAddMembersList] = useState([]);
  const [addMemberError, setAddMemberError] = useState("");

  const OpenAddMemberModal = () => {
    setAddMembersList(existingMembers);
    setAddMemberShow(true);
  };

  async function AddMembers() {
    try {
      setLoading(true);
      if (addMembersList.length === 0) {
        setAddMemberError("At least one member is required");
        return;
      }
      const payload = {
        conversation_id: groupInfo?.conversation_id,
        members: addMembersList.map((member) => member.value),
      };
      const response = await axiosInstance.put(
        "/chat/add-group-members",
        payload,
      );
      if (response.data.status === "success" || response.status === 200) {
        toast.success(response.data.message || "Members added successfully");
        // Close modal
        setAddMemberShow(false);

        // Clear selected members
        setAddMembersList([]);

        // Clear error
        setAddMemberError("");
      }
    } catch (error) {
      toast.error(error?.response?.data?.message || "Failed to add members");
      console.log(error?.response?.data?.message || "Failed to add members");
    } finally {
      setLoading(false);
    }
  }

  // Leave group

  const [leaveGroupShow, setLeaveGroupShow] = useState(false);
  const [leaveConversationId, setLeaveConversationId] = useState("");

  function OpenLeaveModal(convesationId) {
    setLeaveGroupShow(true);
    setLeaveConversationId(convesationId);
  }
  async function LeaveGroup() {
    try {
      setLoading(true);
      const payload = {
        conversation_id: leaveConversationId,
      };
      const response = await axiosInstance.put("/chat/leave-group", payload);
      if (response.data.status === "success" || response.status === 200) {
        toast.success(
          response.data.message || "Leaved from group successfully",
        );
        setLeaveGroupShow(false);
        // Refresh Sidebar
        setRefreshSidebar((prev) => prev + 1);
        setSelectedUser(null);
      }
    } catch (error) {
      toast.error(error.response.data.message || "Failed to leave from group");
      console.log(error.response.data.message || "Failed to leave from group");
    } finally {
      setLoading(false);
    }
  }
  return (
    <>
      <div className="chat-header">
        <div className="d-flex align-items-baseline gap-2">
          <span
            className="fs-4 mobile_hamburger"
            onClick={() => setShowMobileSidebar(true)}
          >
            <RxHamburgerMenu />
          </span>

          <div>
            <h5>{selectedUser?.name || selectedUser?.group_name}</h5>
            {selectedUser?.type === "group" ? (
              <p
                className="groupinfo-text"
                onClick={() => handleInfoShow(selectedUser.conversation_id)}
              >
                Group info
              </p>
            ) : (
              ""
            )}
          </div>
        </div>

        <div className="chat-header-actions">
          <button className="profile-btn" onClick={handleProfileShow}>
            <FaRegUser />
            <span className="d-none d-lg-inline">Profile</span>
          </button>

          <button className="create-group-btn" onClick={handleGroupShow}>
            <FaUserGroup />
            <span className="d-none d-lg-inline">Create Group</span>
          </button>

          <button className="logout-btn" onClick={handleLogout}>
            <FiLogOut />
            <span className="d-none d-lg-inline">Logout</span>
          </button>
        </div>
      </div>

      {/* Profile Offcanvas */}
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

      {/* create group modal  */}
      <Modal
        show={groupshow}
        onHide={handleGroupClose}
        centered
        className="create-group-modal"
      >
        <Modal.Header closeButton className="group-modal-header">
          <Modal.Title className="group-modal-title">Create Group</Modal.Title>
        </Modal.Header>

        <Modal.Body className="group-modal-body">
          {/* Group Name */}
          <div className="group-field mb-4">
            <label className="group-label">Group Name</label>

            <input
              type="text"
              className="group-name-input"
              placeholder="Enter group name"
              value={groupName}
              onChange={(e) => {
                setGroupName(e.target.value);

                if (e.target.value.trim()) {
                  setGroupError((prev) => ({
                    ...prev,
                    groupname: "",
                  }));
                }
              }}
            />
            <div style={{ color: "red", fontSize: "12px" }}>
              {groupError.groupname}
            </div>
          </div>

          {/* Select Members */}
          <div className="group-field">
            <label className="group-label">Add Members</label>

            <Select
              closeMenuOnSelect={false}
              isMulti
              options={allUsersList}
              className="group-member-select"
              classNamePrefix="group-select"
              placeholder="Search and select members..."
              value={members}
              // onChange={(selectedOptions) => {
              //   setMembers(selectedOptions || []);
              // }}
              onChange={(selectedUsers) => {
                setMembers(selectedUsers || []);

                if (selectedUsers && selectedUsers.length > 0) {
                  setGroupError((prev) => ({
                    ...prev,
                    members: "",
                  }));
                }
              }}
            />
            <div style={{ color: "red", fontSize: "12px" }}>
              {groupError.members}
            </div>
          </div>
        </Modal.Body>

        <Modal.Footer className="group-modal-footer">
          <Button
            variant="light"
            className="group-cancel-btn"
            onClick={handleGroupClose}
          >
            Cancel
          </Button>

          <Button
            variant="primary"
            className="group-save-btn"
            onClick={CreateGroup}
          >
            Create Group
          </Button>
        </Modal.Footer>
      </Modal>

      {/* group info  */}
      <div>
        <Offcanvas
          show={groupInfoshow}
          onHide={handleInfoClose}
          placement="end"
          className="profileOffCanvas"
        >
          <Offcanvas.Header closeButton>
            {/* <Offcanvas.Title className="profile-title">My Profile</Offcanvas.Title> */}
          </Offcanvas.Header>

          <Offcanvas.Body className="group-info-body">
            {loading ? (
              "Loading..."
            ) : (
              <div className="group-info-container">
                {/* Group Profile */}
                <div className="group-profile-section">
                  <div className="group-avatar">
                    {groupInfo?.group_name?.charAt(0).toUpperCase()}
                  </div>

                  <h4 className="group-name">{groupInfo?.group_name}</h4>

                  <p className="group-created">
                    Group • {groupInfo?.members?.length} members
                  </p>
                </div>

                {/* Members */}
                <div className="group-members-section">
                  <div className="group-section-title">
                    <span>Members</span>
                    <span className="member-count">
                      {groupInfo?.members?.length}
                    </span>
                  </div>

                  {/* Member */}
                  {groupInfo?.members?.length > 0 ? (
                    groupInfo?.members?.map((grp) => (
                      <div className="group-member">
                        <div className="member-avatar">
                          {grp.name.charAt(0)}
                        </div>

                        <div className="member-details">
                          <div className="member-name">{grp.name}</div>

                          <div className="member-status">
                            {grp.role === "member" ? "" : "You"}
                          </div>
                        </div>
                        {grp.role === "admin" && (
                          <span className="admin-badge">Admin</span>
                        )}
                      </div>
                    ))
                  ) : (
                    <div>Members not available</div>
                  )}
                </div>

                {/* Group Actions */}
                <div className="group-actions">
                  <button
                    className="group-action-btn"
                    onClick={() => {
                      handleInfoClose();
                      OpenAddMemberModal();
                    }}
                  >
                    <span className="action-icon">＋</span>
                    Add Members
                  </button>

                  {/* <button className="group-action-btn">
          <span className="action-icon">✎</span>
          Edit Group
        </button> */}
                </div>

                {/* Leave Group */}
                <div className="leave-group-section">
                  <button
                    className="leave-group-btn"
                    onClick={() => {
                      handleInfoClose();
                      OpenLeaveModal(groupInfo?.conversation_id);
                    }}
                  >
                    Leave Group
                  </button>
                </div>
              </div>
            )}
          </Offcanvas.Body>
        </Offcanvas>
      </div>

      {/* add member to group  */}
      <Modal
        show={addMemberShow}
        onHide={() => setAddMemberShow(false)}
        centered
        className="create-group-modal"
      >
        <Modal.Header closeButton className="group-modal-header">
          <Modal.Title className="group-modal-title">Add Member</Modal.Title>
        </Modal.Header>

        <Modal.Body className="group-modal-body">
          {/* Group Name */}
          <div className="group-field mb-4">
            <label className="group-label">Group Name</label>

            <input
              type="text"
              className="group-name-input"
              disabled
              value={groupInfo?.group_name}
            />
          </div>

          {/* Select Members */}
          <div className="group-field">
            <label className="group-label">Add Members</label>

            <Select
              closeMenuOnSelect={false}
              isMulti
              options={allUsersList}
              className="group-member-select"
              classNamePrefix="group-select"
              placeholder="Search and select members..."
              value={addMembersList}
              onChange={(selectedUsers) => {
                setAddMembersList(selectedUsers || []);

                if (selectedUsers?.length > 0) {
                  setAddMemberError("");
                }
              }}
            />
            <div style={{ color: "red", fontSize: "12px" }}>
              {addMemberError}
            </div>
          </div>
        </Modal.Body>

        <Modal.Footer className="group-modal-footer">
          <Button
            variant="light"
            className="group-cancel-btn"
            onClick={() => setAddMemberShow(false)}
          >
            Cancel
          </Button>

          <Button
            variant="primary"
            className="group-save-btn"
            onClick={AddMembers}
          >
            Add Member
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Leave group  */}
      <Modal
        show={leaveGroupShow}
        onHide={() => setLeaveGroupShow(false)}
        centered
        className="create-group-modal"
      >
        <Modal.Header closeButton className="group-modal-header">
          <Modal.Title className="group-modal-title">Leave Group</Modal.Title>
        </Modal.Header>

        <Modal.Body className="group-modal-body">
          <h6> Are you sure want to leave the group ?</h6>
        </Modal.Body>

        <Modal.Footer className="group-modal-footer">
          <Button
            variant="light"
            className="group-cancel-btn"
            onClick={() => setLeaveGroupShow(false)}
          >
            Cancel
          </Button>

          <Button
            variant="danger"
            className="group-save-btn"
            onClick={() => LeaveGroup()}
          >
            Leave
          </Button>
        </Modal.Footer>
      </Modal>
    </>
  );
}
