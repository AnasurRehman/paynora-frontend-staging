import React, { SetStateAction, useState } from "react";
import { useLocation } from "react-router-dom";
import { useDepositAmountMutation } from "../service";
import { EntityDrawer, NotificationModal } from "@/components";
import { Check, TriangleAlert } from "lucide-react";
import * as Yup from "yup";

interface DepositAmountProps {
  open: boolean;
  setOpen: React.Dispatch<SetStateAction<boolean>>;
}

const DepositAmount: React.FC<DepositAmountProps> = ({ open, setOpen }) => {
  const location = useLocation().pathname.split("/");
  const AccountID = location.length > 4 ? location[location.length - 1] : null;
  const [apiResult, setApiResult] = useState<{
    Status: boolean | null;
    Message: string;
  }>({ Status: null, Message: "" });

  const [transfer, { isLoading }] = useDepositAmountMutation();

  const handleSubmit = async (data: any) => {
    let result: any;
    result = await transfer({ AccountID, ...data });

    if (result?.data) {
      setApiResult({
        Status: result?.data?.Status,
        Message: result?.data?.Message,
      });
    } else
      setApiResult({
        Status: false,
        Message: result?.error?.data?.message || "An error occurred",
      });
  };

  const handleExit = () => {
    setApiResult({ Status: null, Message: "" });
    setOpen(false);
  };

  const fields = [
    {
      name: "Amount",
      label: "Amount",
      type: "number",
      required: true,
      customValidation: Yup.string()
        .required("Amount is required")
        .min(1, "Amount should be more than 1"),
    },
  ];
  return (
    <>
      <EntityDrawer
        open={open}
        setOpen={() => setOpen(false)}
        fields={fields}
        handleSubmit={handleSubmit}
        isEditMode={false}
        title="Deposit payment"
        entityName="Account"
        buttonText="Collect"
        loading={isLoading}
        buttonLoading={isLoading}
      />

      <NotificationModal
        open={apiResult.Status === true}
        icon={<Check />}
        setOpen={handleExit}
        title="Success"
        subtitle={apiResult.Message}
        dialogClassName="border-green-500 text-green-500"
        subTitleClassName="font-normal"
        titleClassName="text-textBlack"
      />
      <NotificationModal
        open={apiResult.Status === false}
        icon={<TriangleAlert />}
        setOpen={() => setApiResult({ Status: null, Message: "" })}
        title="Error"
        closeButton=""
        subtitle={apiResult.Message}
        titleClassName="text-textBlack"
        subTitleClassName="font-normal"
        dialogClassName="border-red-500 text-red-500"
      />
    </>
  );
};

export default DepositAmount;
