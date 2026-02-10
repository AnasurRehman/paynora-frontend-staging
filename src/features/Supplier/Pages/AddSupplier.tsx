import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  useCreateSupplierMutation,
  useGetSupplierByIdQuery,
  useUpdateSupplierMutation,
} from "../service";
import { EntityDrawer, NotificationModal } from "@/components";
import { Check, TriangleAlert } from "lucide-react";
import * as Yup from "yup";

const AddSupplier: React.FC = () => {
  const location = useLocation().pathname.split("/");
  const SupplierID = location.length > 4 ? location[location.length - 1] : null;
  const navigate = useNavigate();
  const [apiResult, setApiResult] = useState<{
    Status: boolean | null;
    Message: string;
  }>({ Status: null, Message: "" });
  const {
    data: GetSupplierData,
    isLoading,
    isFetching,
  } = useGetSupplierByIdQuery(SupplierID, { skip: !SupplierID });

  const [createSupplier, { isLoading: isCreating }] =
    useCreateSupplierMutation();

  const [updateSupplier, { isLoading: isUpdating }] =
    useUpdateSupplierMutation();

  const handleSubmit = async (data: any) => {
    let result: any;
    if (SupplierID) {
      result = await updateSupplier({ SupplierID, ...data });
    } else {
      result = await createSupplier(data);
    }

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
    navigate(-1);
  };

  const fields = [
    {
      name: "Name",
      label: "Supplier Name",
      value: GetSupplierData?.Data?.SupplierName,
      required: true,
      customValidation: Yup.string().required("Supplier Name is required"),
    },
    {
      name: "BankAccount",
      label: "Bank Account",
      value: GetSupplierData?.Data?.BankAccount,
      required: true,
      customValidation: Yup.string().required("Bank Account is required"),
    },
    {
      name: "ContactName",
      label: "Contact Name",
      value: GetSupplierData?.Data?.ContactName,
      required: true,
      customValidation: Yup.string().required("Contact Name is required"),
    },
    {
      name: "Phone",
      label: "Phone Number",
      value: GetSupplierData?.Data?.Phone,
      required: true,
      customValidation: Yup.string().required("Phone is required"),
    },
  ];
  return (
    <>
      <EntityDrawer
        open={true}
        setOpen={() => navigate(-1)}
        fields={fields}
        handleSubmit={handleSubmit}
        isEditMode={!!SupplierID}
        title={SupplierID ? "Edit Supplier" : "Add Supplier"}
        entityName="Supplier"
        loading={isLoading || isFetching}
        buttonLoading={isCreating || isUpdating}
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

export default AddSupplier;
