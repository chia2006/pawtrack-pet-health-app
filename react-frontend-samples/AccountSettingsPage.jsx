import { useState } from "react";
import { useNavigate } from "react-router-dom";

import { getErrorMessage } from "../../api/client";
import { changePassword, deleteCurrentUser } from "../../api/users";
import { ChangePasswordForm } from "../../components/ChangePasswordForm/ChangePasswordForm";
import { ConfirmDialog } from "../../components/ConfirmDialog/ConfirmDialog";
import { clearTokens } from "../../utils/auth";

import "./AccountSettingsPage.css";

// Settings → Account & security: change password, log out, delete account.
export function AccountSettingsPage() {
  const navigate = useNavigate();
  // Which pop-up is open: null, "logout" or "delete"
  const [openDialog, setOpenDialog] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState(null);

  function handleLogoutClick() {
    setOpenDialog("logout");
  }

  function handleDeleteClick() {
    setDeleteError(null);
    setOpenDialog("delete");
  }

  function handleCloseDialog() {
    setOpenDialog(null);
  }

  function handleConfirmLogout() {
    clearTokens();
    navigate("/login");
  }

  async function handleConfirmDelete() {
    setIsDeleting(true);
    try {
      await deleteCurrentUser();
      clearTokens();
      navigate("/login");
    } catch (error) {
      setDeleteError(getErrorMessage(error));
      setOpenDialog(null);
      setIsDeleting(false);
    }
  }

  return (
    <>
      <section className="card">
        <div className="card__header">
          <h2>Change password</h2>
        </div>
        <div className="account__narrow">
          <ChangePasswordForm onSubmit={changePassword} />
        </div>
      </section>

      <section className="card account__row">
        <div>
          <h2>Log out</h2>
          <p className="muted">Sign out of PawTrack on this device.</p>
        </div>
        <button type="button" className="button" onClick={handleLogoutClick}>
          Log out
        </button>
      </section>

      <section className="card account__row account__danger">
        <div>
          <h2>Delete account</h2>
          <p className="muted">
            Permanently remove your account and all your pets' records.
          </p>
          {deleteError && <p className="field__error">{deleteError}</p>}
        </div>
        <button
          type="button"
          className="button button--danger"
          onClick={handleDeleteClick}
        >
          Delete account
        </button>
      </section>

      {openDialog === "logout" && (
        <ConfirmDialog
          title="Log out of PawTrack?"
          message="You'll need to log in again to see your pets."
          confirmLabel="Log out"
          onConfirm={handleConfirmLogout}
          onCancel={handleCloseDialog}
        />
      )}

      {openDialog === "delete" && (
        <ConfirmDialog
          title="Delete your account?"
          message="This deletes your account and every pet, dose and meal record in it. It can't be undone."
          confirmLabel="Delete my account"
          isDanger
          isBusy={isDeleting}
          onConfirm={handleConfirmDelete}
          onCancel={handleCloseDialog}
        />
      )}
    </>
  );
}
