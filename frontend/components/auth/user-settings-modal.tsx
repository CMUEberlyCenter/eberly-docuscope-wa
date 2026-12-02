// components/auth/user-settings-modal.tsx
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle 
} from "#components/ui/dialog"
import { Settings } from "#components/auth/settings/settings"

interface UserSettingsModalProps {
  isOpen: boolean
  onOpenChange: (open: boolean) => void
}

export function UserSettingsModal({ isOpen, onOpenChange }: UserSettingsModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="tw:sm:max-w-[800px] tw:w-full tw:max-h-[85vh] tw:overflow-y-auto tw:p-0">
        {/* <DialogHeader className="tw:ps-2 tw:pt-2 tw:pb-2">
          <DialogTitle>User Settings</DialogTitle>
        </DialogHeader> */}
        <div className="tw:px-6 tw:pb-6 tw:pt-4">
          <Settings view="account" />
        </div>
      </DialogContent>
    </Dialog>
  )
}
