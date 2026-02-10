import * as React from "react";
import { Drawer as DrawerPrimitive } from "vaul";
import { cn } from "@/lib/utils";
import { useMediaQuery } from "@/helper";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "./dialog";
import { Button } from "./button";
import { PanelLeftClose } from "lucide-react";
import { Loader } from "../svg";
import { FormGenerator } from "./forms";

function Drawer({
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Root>) {
  return <DrawerPrimitive.Root data-slot="drawer" {...props} />;
}

function DrawerTrigger({
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Trigger>) {
  return <DrawerPrimitive.Trigger data-slot="drawer-trigger" {...props} />;
}

function DrawerPortal({
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Portal>) {
  return <DrawerPrimitive.Portal data-slot="drawer-portal" {...props} />;
}

function DrawerClose({
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Close>) {
  return <DrawerPrimitive.Close data-slot="drawer-close" {...props} />;
}

function DrawerOverlay({
  className,
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Overlay>) {
  return (
    <DrawerPrimitive.Overlay
      data-slot="drawer-overlay"
      className={cn(
        "data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 fixed inset-0 z-50 bg-black/50",
        className,
      )}
      {...props}
    />
  );
}

function DrawerContent({
  className,
  children,
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Content>) {
  return (
    <DrawerPortal data-slot="drawer-portal">
      <DrawerOverlay />
      <DrawerPrimitive.Content
        data-slot="drawer-content"
        className={cn(
          "group/drawer-content bg-background fixed z-50 flex h-auto flex-col",
          "data-[vaul-drawer-direction=top]:inset-x-0 data-[vaul-drawer-direction=top]:top-0 data-[vaul-drawer-direction=top]:mb-24 data-[vaul-drawer-direction=top]:max-h-[80vh] data-[vaul-drawer-direction=top]:rounded-b-lg data-[vaul-drawer-direction=top]:border-b",
          "data-[vaul-drawer-direction=bottom]:inset-x-0 data-[vaul-drawer-direction=bottom]:bottom-0 data-[vaul-drawer-direction=bottom]:mt-24 data-[vaul-drawer-direction=bottom]:max-h-[80vh] data-[vaul-drawer-direction=bottom]:rounded-t-lg data-[vaul-drawer-direction=bottom]:border-t",
          "data-[vaul-drawer-direction=right]:inset-y-0 data-[vaul-drawer-direction=right]:right-0 data-[vaul-drawer-direction=right]:w-3/4 data-[vaul-drawer-direction=right]:border-l data-[vaul-drawer-direction=right]:sm:max-w-sm",
          "data-[vaul-drawer-direction=left]:inset-y-0 data-[vaul-drawer-direction=left]:left-0 data-[vaul-drawer-direction=left]:w-3/4 data-[vaul-drawer-direction=left]:border-r data-[vaul-drawer-direction=left]:sm:max-w-sm",
          className,
        )}
        {...props}
      >
        <div className="bg-muted mx-auto mt-4 hidden h-2 w-[100px] shrink-0 rounded-full group-data-[vaul-drawer-direction=bottom]/drawer-content:block" />
        {children}
      </DrawerPrimitive.Content>
    </DrawerPortal>
  );
}

function DrawerHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="drawer-header"
      className={cn(
        "flex flex-col gap-0.5 p-4 group-data-[vaul-drawer-direction=bottom]/drawer-content:text-center group-data-[vaul-drawer-direction=top]/drawer-content:text-center md:gap-1.5 md:text-left",
        className,
      )}
      {...props}
    />
  );
}

function DrawerFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="drawer-footer"
      className={cn("mt-auto flex flex-col gap-2 p-4", className)}
      {...props}
    />
  );
}

function DrawerTitle({
  className,
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Title>) {
  return (
    <DrawerPrimitive.Title
      data-slot="drawer-title"
      className={cn("text-foreground font-semibold", className)}
      {...props}
    />
  );
}

function DrawerDescription({
  className,
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Description>) {
  return (
    <DrawerPrimitive.Description
      data-slot="drawer-description"
      className={cn("text-muted-foreground text-sm", className)}
      {...props}
    />
  );
}

export interface DrawerDialogDemoProps {
  open: boolean;
  setOpen: (open: boolean) => void;
  title?: string;
  description?: string;
  children?: React.ReactNode;
  footer?: React.ReactNode;
  direction?: "top" | "bottom" | "left" | "right";
  header?: React.ReactNode;
  dialogContentClassName?: string;
  drawerContentClassName?: string;
  loading?: boolean;
}

const ResponsiveDrawer = ({
  open,
  setOpen,
  title,
  description,
  children,
  footer,
  direction = "right",
  header,
  dialogContentClassName,
  drawerContentClassName,
  loading,
}: DrawerDialogDemoProps) => {
  const isDesktop = useMediaQuery("(min-width: 768px)");

  if (!isDesktop) {
    return (
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          className={dialogContentClassName}
          showCloseButton={!isDesktop}
        >
          {loading ? (
            <div className="flex w-full items-center justify-center">
              <Loader />
            </div>
          ) : (
            <>
              <DialogHeader className="text-left">
                {title && <DialogTitle asChild>{title}</DialogTitle>}
                {description && (
                  <DialogDescription>{description}</DialogDescription>
                )}
              </DialogHeader>
              {children}
              {footer && footer}
            </>
          )}
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Drawer open={open} onOpenChange={setOpen} direction={direction}>
      <DrawerContent
        className={cn(drawerContentClassName, loading && "flex justify-center")}
      >
        {loading ? (
          <div className="flex w-full items-center justify-center">
            <Loader />
          </div>
        ) : (
          <>
            {header ? (
              header
            ) : (
              <DrawerHeader className="text-left">
                {title && <DrawerTitle>{title}</DrawerTitle>}
                {description && (
                  <DrawerDescription>{description}</DrawerDescription>
                )}
              </DrawerHeader>
            )}
            {children}
            {footer && footer}
          </>
        )}
      </DrawerContent>
    </Drawer>
  );
};

export interface FilterDrawerProps {
  open: boolean;
  setOpen: () => void;
  fields: any[];
  onSubmit: (data: any) => void;
  onReset: () => void;
}

const FilterDrawer: React.FC<FilterDrawerProps> = ({
  open,
  setOpen,
  fields,
  onSubmit,
  onReset,
}) => {
  const formId = "filter";
  return (
    <ResponsiveDrawer
      open={open}
      setOpen={() => setOpen()}
      header={
        <DrawerHeader className="flex flex-row w-full items-center ">
          <h1 className="text-xl font-semibold">Search Filters</h1>
          <Button
            className="bg-primary text-white ml-auto p-1.5"
            onClick={() => setOpen()}
          >
            <PanelLeftClose />
          </Button>
        </DrawerHeader>
      }
      children={
        <div className="p-4">
          <FormGenerator fields={fields} onSubmit={onSubmit} formID={formId} />
        </div>
      }
      footer={
        <DrawerFooter className="flex flex-row gap-2 px-4">
          <Button type="submit" className="p-2 w-1/2" form={formId}>
            Apply
          </Button>
          <Button className="p-2 w-1/2" onClick={onReset} type="button">
            Reset
          </Button>
        </DrawerFooter>
      }
    />
  );
};

export interface EntityDrawerProps {
  open: boolean;
  setOpen: () => void;
  isEditMode: boolean;
  handleSubmit: (data: any) => void;
  title: string;
  entityName: string;
  fields: any[];
  dialogContentClassName?: string;
  drawerContentClassName?: string;
  loading?: boolean;
  disabled?: boolean;
  buttonLoading?: boolean;
  buttonText?: string;
}

const EntityDrawer: React.FC<EntityDrawerProps> = ({
  open,
  setOpen,
  isEditMode,
  handleSubmit,
  title,
  entityName,
  fields,
  dialogContentClassName,
  drawerContentClassName,
  loading,
  disabled,
  buttonLoading,
  buttonText,
}) => {
  return (
    <ResponsiveDrawer
      open={open}
      setOpen={setOpen}
      dialogContentClassName={dialogContentClassName}
      drawerContentClassName={drawerContentClassName}
      loading={loading}
      header={
        <DrawerHeader className="flex flex-row w-full items-center ">
          <h1 className="text-xl font-semibold">{title}</h1>
          <Button
            className="bg-primary text-white ml-auto p-1.5"
            onClick={setOpen}
          >
            <PanelLeftClose />
          </Button>
        </DrawerHeader>
      }
      children={
        <FormGenerator
          formClassName="px-4"
          formID="submit"
          fields={fields}
          onSubmit={handleSubmit}
        />
      }
      footer={
        <DrawerFooter className="flex flex-row gap-2 px-4">
          <Button
            type="submit"
            form="submit"
            loading={buttonLoading}
            disabled={buttonLoading || disabled}
            className="p-2 w-1/2"
          >
            {buttonText
              ? buttonText
              : isEditMode
                ? `Update ${entityName}`
                : `Add ${entityName}`}
          </Button>
          <Button
            type="button"
            className="p-2 w-1/2"
            onClick={setOpen}
            disabled={loading}
          >
            Cancel
          </Button>
        </DrawerFooter>
      }
    />
  );
};

export {
  Drawer,
  DrawerPortal,
  DrawerOverlay,
  DrawerTrigger,
  DrawerClose,
  DrawerContent,
  DrawerHeader,
  DrawerFooter,
  DrawerTitle,
  DrawerDescription,
  ResponsiveDrawer,
  FilterDrawer,
  EntityDrawer,
};
