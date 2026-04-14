import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  useCreatePurchaseOrdersMutation,
  useGetPurchaseOrdersByIdQuery,
  useUpdatePurchaseOrdersMutation,
} from "../service";
import {
  Button,
  CustomSelect,
  // DateInput,
  DrawerFooter,
  DrawerHeader,
  FormInput,
  NotificationModal,
  ResponsiveDrawer,
} from "@/components";
import { Check, PanelLeftClose, Trash, TriangleAlert } from "lucide-react";
import * as Yup from "yup";
import { useGetAllSuppliersQuery } from "@/features/Supplier/service";
import { FieldArray, Form, FormikProvider, useFormik } from "formik";
import { useGetAllProductsQuery } from "@/features/Product/service";
import { getArrayFieldError, getFieldError } from "@/helper";

const AddPurchaseOrders: React.FC = () => {
  const location = useLocation().pathname.split("/");
  const PurchaseOrderID =
    location.length > 4 ? location[location.length - 1] : null;
  const navigate = useNavigate();
  const [apiResult, setApiResult] = useState<{
    Status: boolean | null;
    Message: string;
  }>({ Status: null, Message: "" });
  let totalAmount: number;

  const {
    data: GetSuppliers,
    isLoading: isSupplierLoading,
    isFetching: isSupplierFetching,
  } = useGetAllSuppliersQuery({
    filters: {
      Active: true,
    },
  });

  const {
    data: GetProducts,
    isLoading: isProductLoading,
    isFetching: isProductFetching,
  } = useGetAllProductsQuery(null);

  const {
    data: GetPurchaseOrderData,
    isLoading: isOrderLoading,
    isFetching: isOrderFetching,
  } = useGetPurchaseOrdersByIdQuery(PurchaseOrderID, {
    skip: !PurchaseOrderID,
  });

  const [createPurchaseOrder, { isLoading: isCreating }] =
    useCreatePurchaseOrdersMutation();

  const [updatePurchaseOrder, { isLoading: isUpdating }] =
    useUpdatePurchaseOrdersMutation();

  const handleExit = () => {
    setApiResult({ Status: null, Message: "" });
    navigate(-1);
  };

  const validationSchema = Yup.object().shape({
    SupplierID: Yup.number().required("Supplier is required"),

    ExpectedDate: Yup.date()
      // .required("Expected date is required")
      .min(
        new Date(new Date().setHours(0, 0, 0, 0)),
        "Expected date cannot be in the past",
      ),

    // TotalAmount: Yup.number()
    //   .required("Total amount is required")
    //   .min(0, "Total amount cannot be negative"),

    OrderDetails: Yup.array()
      .of(
        Yup.object().shape({
          ProductID: Yup.number().required("Product is required"),

          QuantityOrdered: Yup.number()
            .required("Quantity is required")
            .integer("Quantity must be an integer")
            .min(1, "Quantity must be at least 1"),

          UnitCost: Yup.number()
            .required("Unit cost is required")
            .min(0, "Unit cost cannot be negative"),
        }),
      )
      .min(1, "At least one product is required")
      .required("Order details are required"),
  });

  const initialValues = {
    SupplierID: GetPurchaseOrderData?.Data?.SupplierID,
    ExpectedDate: GetPurchaseOrderData?.Data?.ExpectedDate,
    TotalAmount: null,
    OrderDetails: GetPurchaseOrderData?.Data?.OrderDetails ?? [
      { ProductID: "", QuantityOrdered: null, UnitCost: null },
    ],
  };

  const handleSubmit = async (data: any) => {
    let result: any;
    if (PurchaseOrderID) {
      result = await updatePurchaseOrder({ PurchaseOrderID, ...data });
    } else {
      result = await createPurchaseOrder({ ExpectedDate: new Date(), ...data });
    }

    if (result?.data) {
      navigate(
        `/portal/purchase-orders/receive-purchase-order/${result?.data?.PurchaseOrderID}`,
      );
      // setApiResult({
      //   Status: result?.data?.Status,
      //   Message: result?.data?.Message,
      // });
    } else
      setApiResult({
        Status: false,
        Message: result?.error?.data?.message || "An error occurred",
      });
  };

  const formik = useFormik({
    initialValues,
    enableReinitialize: true,
    onSubmit: handleSubmit,
    validationSchema,
  });

  totalAmount = formik.values.OrderDetails.reduce(
    (sum: number, item: any) =>
      sum + (Number(item.QuantityOrdered) || 0) * (Number(item.UnitCost) || 0),
    0,
  );

  return (
    <>
      <ResponsiveDrawer
        open={true}
        loading={
          isProductLoading ||
          isProductFetching ||
          isOrderLoading ||
          isOrderFetching ||
          isSupplierLoading ||
          isSupplierFetching
        }
        setOpen={() => navigate(-1)}
        drawerContentClassName="data-[vaul-drawer-direction=right]:sm:max-w-1/3"
        header={
          <DrawerHeader className="flex flex-row w-full items-center ">
            <h1 className="text-xl font-semibold">
              {PurchaseOrderID ? "Edit Purchase Order" : "Add Purchase Order"}
            </h1>
            <Button
              className="bg-primary text-white ml-auto p-1.5"
              onClick={() => navigate(-1)}
            >
              <PanelLeftClose />
            </Button>
          </DrawerHeader>
        }
        children={
          <FormikProvider value={formik}>
            <Form
              id="purchaseOrder"
              className="px-4 space-y-4 h-screen overflow-auto"
            >
              <CustomSelect
                label={"Select Supplier"}
                required
                value={formik.values.SupplierID ?? ""}
                onChange={(e) => formik.setFieldValue("SupplierID", e)}
                labelClassName="font-normal"
                options={GetSuppliers?.Data?.map((item: any) => {
                  return { label: item.SupplierName, value: item.SupplierID };
                })}
                error={getFieldError(formik, "SupplierID")}
              />
              {/* <DateInput
                value={formik.values.ExpectedDate ?? new Date()}
                labelClassName="font-normal"
                onChange={(e: Date | undefined) =>
                  e && formik.setFieldValue("ExpectedDate", e)
                }
                label="Select Expected Date"
                minDate={new Date()}
                error={getFieldError(formik, "ExpectedDate")}
              /> */}
              <FieldArray
                name="OrderDetails"
                render={(order) => {
                  return (
                    <div className="space-y-4 ">
                      <div className="flex items-center justify-between border-b pb-2 border-neutral-200">
                        <h1 className="font-semibold text-textBlack">
                          Order items
                        </h1>
                        <Button
                          type="button"
                          onClick={() =>
                            order.push({
                              ProductID: null,
                              QuantityOrdered: null,
                              UnitCost: null,
                            })
                          }
                          // disabled={order.length === GetProducts.Count}
                          className="bg-transparent text-primary hover:text-authInfoColor"
                        >
                          + Add item
                        </Button>
                      </div>
                      <div className="h-[50vh]  pb-4 overflow-y-auto">
                        {formik.values.OrderDetails?.map(
                          (item: any, index: number) => (
                            <div
                              key={index}
                              className="grid grid-cols-2 gap-3 items-enlg:grid-cols-4"
                            >
                              <div className="col-span-2 lg:col-span-1">
                                <CustomSelect
                                  label="Product"
                                  placeholder="Select Product"
                                  required
                                  labelClassName="font-normal"
                                  value={
                                    formik.values.OrderDetails[index].ProductID
                                  }
                                  options={GetProducts?.Data?.map(
                                    (item: any) => ({
                                      label: item.ProductName,
                                      value: item.ProductID,
                                    }),
                                  )}
                                  onChange={(e) =>
                                    formik.setFieldValue(
                                      `OrderDetails.[${index}].ProductID`,
                                      e,
                                    )
                                  }
                                  error={getArrayFieldError(
                                    formik,
                                    "OrderDetails",
                                    index,
                                    "ProductID",
                                  )}
                                />
                              </div>

                              {/* Quantity */}
                              <div className="col-span-1">
                                <FormInput
                                  label="Quantity"
                                  labelClassName="font-normal"
                                  required
                                  placeholder="Quantity"
                                  inputClass="py-1.5 px-2"
                                  value={item.QuantityOrdered}
                                  onChange={(e) =>
                                    formik.setFieldValue(
                                      `OrderDetails.[${index}].QuantityOrdered`,
                                      e.target.value,
                                    )
                                  }
                                  error={getArrayFieldError(
                                    formik,
                                    "OrderDetails",
                                    index,
                                    "QuantityOrdered",
                                  )}
                                />
                              </div>
                              {/* Cost + Delete */}
                              <div className="col-span-1 relative flex justify-between items-center gap-2">
                                <FormInput
                                  label="Cost"
                                  labelClassName="font-normal"
                                  required
                                  placeholder="Cost"
                                  inputClass="py-1.5 px-2"
                                  value={item.UnitCost}
                                  onChange={(e) =>
                                    formik.setFieldValue(
                                      `OrderDetails.[${index}].UnitCost`,
                                      e.target.value,
                                    )
                                  }
                                  error={getArrayFieldError(
                                    formik,
                                    "OrderDetails",
                                    index,
                                    "UnitCost",
                                  )}
                                />
                                {/* {index > 0 && ( */}
                                <div className="absolute top-8 -right-11">
                                  <Button
                                    type="button"
                                    variant="addItem"
                                    disabled={index <= 0}
                                    className="h-9 w-8 rounded-sm bg-red-400 border-none hover:bg-red-400/90"
                                    onClick={() => order.remove(index)}
                                  >
                                    <Trash />
                                  </Button>
                                </div>
                                {/* )} */}
                              </div>
                            </div>
                          ),
                        )}
                      </div>
                    </div>
                  );
                }}
              />
              <div className="flex space-x-2 border-t pt-4 font-semibold justify-end">
                <h1>Total amount:</h1>
                <p>{totalAmount ?? 0} PKR/-</p>
              </div>
            </Form>
          </FormikProvider>
        }
        footer={
          <DrawerFooter className="flex flex-row gap-2 px-4">
            <Button
              type="submit"
              className="p-2 w-1/2"
              loading={isCreating || isUpdating}
              disabled={isCreating || isUpdating}
              form={"purchaseOrder"}
            >
              Submit
            </Button>
            <Button
              className="p-2 w-1/2"
              onClick={() => navigate(-1)}
              type="button"
            >
              Cancel
            </Button>
          </DrawerFooter>
        }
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

export default AddPurchaseOrders;
