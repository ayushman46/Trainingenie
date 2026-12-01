'use client';
import type { ComponentProps, ReactNode } from 'react';
import {
  Dialog as Root,
  DialogBackdrop as Backdrop,
  DialogClose as Close,
  DialogContent as Content,
  DialogDescription as Description,
  DialogTitle as Title,
  DialogTrigger as Trigger,
} from '@ui-sdk/react/dialog';
import {
  AlertDialog as AlertRoot,
  AlertDialogBackdrop as AlertBackdrop,
  AlertDialogClose as AlertClose,
  AlertDialogContent as AlertContent,
  AlertDialogDescription as AlertDescription,
  AlertDialogTitle as AlertTitle,
  AlertDialogTrigger as AlertTrigger,
} from '@ui-sdk/react/alert-dialog';
import { cn } from './cn';
import { useAfterCloseClick, useAfterCloseRoot } from './after-close';

type Cls<P> = Omit<P, 'className'> & { className?: string };

type AfterClose = {
  /** Runs once the dialog has finished closing: for what changes the page in its place, so nothing jumps while it fades. */
  afterClose?: () => void;
};

/** A window over the page for a task that needs its own space: a form, details, a choice. Closes on Escape or a click outside. */
export function Dialog({ onOpenChangeComplete, ...props }: ComponentProps<typeof Root>) {
  const after = useAfterCloseRoot(onOpenChangeComplete);
  return after.provide(<Root {...props} onOpenChangeComplete={after.complete} />);
}
/** The button that opens a Dialog. It keeps its usual look while the dialog is open (a menu's or popover's button shows as pressed). */
export function DialogTrigger(props: ComponentProps<typeof Trigger>) {
  return <Trigger data-ui-dialog="" {...props} />;
}
/** Closes the dialog. `afterClose` runs once it has finished closing: use it for anything that changes the page, so the dialog fades out first. */
export function DialogClose({ afterClose, onClick, ...props }: ComponentProps<typeof Close> & AfterClose) {
  return <Close {...props} onClick={useAfterCloseClick(afterClose, onClick)} />;
}

export type DialogContentProps = Cls<ComponentProps<typeof Content>> & {
  /** `wide` for forms with many fields, `drawer` for a panel that slides in from the right, `sheet` for one that rises from the bottom (best on a phone). */
  variant?: 'default' | 'wide' | 'drawer' | 'sheet';
};

/** The window of a Dialog, with the dimmed backdrop behind it */
export function DialogContent({ variant = 'default', className, children, ...props }: DialogContentProps) {
  return (
    <>
      <Backdrop className="ui-backdrop" />
      <Content className={cn('ui-dialog', variant !== 'default' && `ui-dialog--${variant}`, className)} {...props}>
        {children}
      </Content>
    </>
  );
}

/** The top of a Dialog, holding its title and description */
export function DialogHeader({ className, ...props }: ComponentProps<'div'>) {
  return <div className={cn('ui-dialog-header', className)} {...props} />;
}
/** The heading of a Dialog, read out as its name. Every dialog needs one. */
export function DialogTitle({ className, ...props }: Cls<ComponentProps<typeof Title>>) {
  return <Title className={cn('ui-dialog-title', className)} {...props} />;
}
/** A line under a Dialog's title saying what it is for, read out as its description */
export function DialogDescription({ className, ...props }: Cls<ComponentProps<typeof Description>>) {
  return <Description className={cn('ui-dialog-description', className)} {...props} />;
}
/** The bottom row of a Dialog, holding its buttons */
export function DialogFooter({ className, ...props }: ComponentProps<'div'>) {
  return <div className={cn('ui-dialog-footer', className)} {...props} />;
}

/** A question the person must answer before going on (delete, discard). It does not close on a click outside. */
export function AlertDialog({ onOpenChangeComplete, ...props }: ComponentProps<typeof AlertRoot>) {
  const after = useAfterCloseRoot(onOpenChangeComplete);
  return after.provide(<AlertRoot {...props} onOpenChangeComplete={after.complete} />);
}
/** The button that opens an AlertDialog; it keeps its usual look while the question is open */
export function AlertDialogTrigger(props: ComponentProps<typeof AlertTrigger>) {
  return <AlertTrigger data-ui-dialog="" {...props} />;
}
/** Answers the question and closes. `afterClose` runs once it has finished closing, so the dialog fades out before the page changes. */
export function AlertDialogClose({ afterClose, onClick, ...props }: ComponentProps<typeof AlertClose> & AfterClose) {
  return <AlertClose {...props} onClick={useAfterCloseClick(afterClose, onClick)} />;
}

export type AlertDialogContentProps = Omit<Cls<ComponentProps<typeof AlertContent>>, 'children' | 'title'> & {
  children?: ReactNode;
  /** The question, as the heading: "Delete this booking?" */
  title: ReactNode;
  /** A line under the question saying what happens, for example that it cannot be undone. */
  description?: ReactNode;
};

/** Put the buttons inside: <AlertDialogClose> to cancel, <AlertDialogClose value="confirm"> to agree */
export function AlertDialogContent({ title, description, className, children, ...props }: AlertDialogContentProps) {
  return (
    <>
      <AlertBackdrop className="ui-backdrop" />
      <AlertContent className={cn('ui-dialog', className)} {...props}>
        <div className="ui-dialog-header">
          <AlertTitle className="ui-dialog-title">{title}</AlertTitle>
          {description ? <AlertDescription className="ui-dialog-description">{description}</AlertDescription> : null}
        </div>
        <div className="ui-dialog-footer">{children}</div>
      </AlertContent>
    </>
  );
}
